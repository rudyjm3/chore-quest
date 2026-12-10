import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";

import ts from "typescript";
import { describe, expect, it } from "vitest";

/**
 * Every exported server action must resolve its actor server-side. This is the review surface for
 * exceptions: an action that is not listed here and does not call one of ACTOR_RESOLVERS fails.
 */
const ACTOR_RESOLVERS = ["requireParentContext", "requireChildContext"];

interface Exception {
  /** The call the action must make instead of an actor resolver. */
  mustCall: string;
  reason: string;
}

const EXCEPTIONS: Record<string, Exception> = {
  // Documented safe alternatives: the action resolves the actor itself but tolerates its absence.
  childSignOutAction: {
    mustCall: "getChildContext",
    reason: "Sign-out revokes the current child session if there is one; nothing else is touched.",
  },
  createFamilyAction: {
    mustCall: "getParentContext",
    reason:
      "Onboarding: a signed-in parent with no family yet; it throws UNAUTHORIZED without one.",
  },
  acceptInvitationAction: {
    mustCall: "getParentSession",
    reason: "A signed-in parent who is not yet a member; the token and email match are the check.",
  },
  // Public actions: no session exists yet. Each must apply its per-client rate limit.
  lookupFamilyAction: {
    mustCall: "enforceRateLimit",
    reason: "Child sign-in step 1 (family code lookup) happens before any session exists.",
  },
  childSignInAction: {
    mustCall: "enforceRateLimit",
    reason: "Child sign-in step 2 (PIN) creates the child session.",
  },
};

interface ExportedAction {
  file: string;
  name: string;
  calls: Set<string>;
}

function calledNames(node: ts.Node): Set<string> {
  const names = new Set<string>();
  const visit = (n: ts.Node) => {
    if (ts.isFunctionLike(n)) return;
    if (ts.isCallExpression(n)) {
      const callee = n.expression;
      if (ts.isIdentifier(callee)) names.add(callee.text);
      else if (ts.isPropertyAccessExpression(callee)) names.add(callee.name.text);
      visit(callee);
      for (const argument of n.arguments) {
        if (ts.isArrowFunction(argument) || ts.isFunctionExpression(argument)) {
          visit(argument.body);
        } else {
          visit(argument);
        }
      }
      return;
    }
    ts.forEachChild(n, visit);
  };
  visit(node);
  return names;
}

function isExported(node: ts.Node): boolean {
  return (
    ts.canHaveModifiers(node) &&
    (ts.getModifiers(node) ?? []).some((m) => m.kind === ts.SyntaxKind.ExportKeyword)
  );
}

/** Exported functions (declarations and `export const x = async () => …`) of a module. */
export function exportedActions(file: string, source: string): ExportedAction[] {
  const sf = ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TS);
  const actions: ExportedAction[] = [];
  for (const statement of sf.statements) {
    if (ts.isExportDeclaration(statement) || ts.isExportAssignment(statement)) {
      // Re-exports would hide the implementation from this check.
      actions.push({ file, name: "<re-export>", calls: new Set() });
      continue;
    }
    if (!isExported(statement)) continue;
    if (ts.isFunctionDeclaration(statement) && statement.name && statement.body) {
      actions.push({ file, name: statement.name.text, calls: calledNames(statement.body) });
    } else if (ts.isVariableStatement(statement)) {
      for (const decl of statement.declarationList.declarations) {
        const init = decl.initializer;
        if (
          ts.isIdentifier(decl.name) &&
          init &&
          (ts.isArrowFunction(init) || ts.isFunctionExpression(init))
        ) {
          actions.push({ file, name: decl.name.text, calls: calledNames(init.body) });
        }
      }
    }
  }
  return actions;
}

/** Problems for one action; empty when it is covered. */
export function coverageProblems(action: ExportedAction): string[] {
  if (ACTOR_RESOLVERS.some((name) => action.calls.has(name))) return [];
  const exception = EXCEPTIONS[action.name];
  if (!exception) {
    return [`${action.file}: ${action.name} resolves no actor and is not an allowlisted exception`];
  }
  if (!action.calls.has(exception.mustCall)) {
    return [`${action.file}: ${action.name} must call ${exception.mustCall} (${exception.reason})`];
  }
  return [];
}

const FEATURES = path.resolve(__dirname, "../../src/features");

function actionFiles(): string[] {
  return readdirSync(FEATURES, { recursive: true, encoding: "utf8" })
    .map((rel) => path.join(FEATURES, rel))
    .filter((file) => file.endsWith("actions.ts"))
    .filter((file) => readFileSync(file, "utf8").trimStart().startsWith('"use server"'));
}

describe("server action actor coverage", () => {
  const files = actionFiles();
  const actions = files.flatMap((file) =>
    exportedActions(path.relative(FEATURES, file), readFileSync(file, "utf8")),
  );

  it("finds the server action modules", () => {
    const names = files.map((f) => path.relative(FEATURES, f).replaceAll("\\", "/"));
    expect(names).toEqual(
      expect.arrayContaining(["families/actions.ts", "families/invitation-actions.ts"]),
    );
    expect(actions.length).toBeGreaterThan(40);
  });

  it("every exported action resolves its actor or is an allowlisted exception", () => {
    expect(actions.flatMap(coverageProblems)).toEqual([]);
  });

  it("has no stale exceptions", () => {
    const exported = new Set(actions.map((a) => a.name));
    expect(Object.keys(EXCEPTIONS).filter((name) => !exported.has(name))).toEqual([]);
  });

  it("rejects a new unauthenticated action (analyzer self-test)", () => {
    const source = `"use server";
      export async function leakAction(formData: FormData) {
        return runAction(async () => prisma.child.findMany());
      }
      export const okAction = async () => runAction(async () => {
        const ctx = await requireParentContext();
        return ctx.familyId;
      });
      export async function nestedOnlyAction() {
        const neverCalled = () => requireParentContext();
        return runAction(async () => prisma.child.findMany());
      }
      export async function callbackNestedOnlyAction() {
        return runAction(async () => {
          const neverCalled = () => requireParentContext();
          return prisma.child.findMany();
        });
      }
      export async function childSignInAction() { return signInChild(prisma, {}); }
      export { hiddenAction } from "./elsewhere";`;
    const problems = exportedActions("fake.ts", source).flatMap(coverageProblems);
    expect(problems).toHaveLength(5);
    expect(problems[0]).toContain("leakAction resolves no actor");
    expect(problems[1]).toContain("nestedOnlyAction resolves no actor");
    expect(problems[2]).toContain("callbackNestedOnlyAction resolves no actor");
    expect(problems[3]).toContain("childSignInAction must call enforceRateLimit");
    expect(problems[4]).toContain("<re-export> resolves no actor");
  });
});
