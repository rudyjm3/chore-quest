"use client";

import { ActionForm } from "@/components/shared/action-form";
import { SubmitButton } from "@/components/shared/submit-button";

import { startAdventureAction } from "../actions";

export function StartAdventureButton({ adventureKey }: { adventureKey: string }) {
  return (
    <ActionForm
      action={startAdventureAction}
      successMessage="Welcome aboard, captain!"
      className="space-y-0"
    >
      <input type="hidden" name="adventureKey" value={adventureKey} />
      <SubmitButton
        className="h-14 rounded-2xl px-8 text-lg font-black"
        data-testid="start-adventure"
      >
        Begin the adventure
      </SubmitButton>
    </ActionForm>
  );
}
