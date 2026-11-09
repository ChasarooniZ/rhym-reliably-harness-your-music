import { MODULE_ID } from "../misc.js";

export function setupTurnCue(enabled) {
  Hooks[enabled ? "on" : "off"]("combatTurnChange", startTurnSound);
  Hooks[enabled ? "on" : "off"](
    "getActorSheetHeaderButtons",
    getActorSheetHeaderButtons,
  );
}

async function startTurnSound(encounter, oldCombatant, newCombatant) {
  const combatant = encounter?.combatants?.get(newCombatant?.combatantId);
  if (!combatant) return;
  const flag = combatant?.actor?.getFlag(MODULE_ID, "turn-cue");
  const sfx = flag?.sfx;
  const volume = (flag?.volume ?? 50) / 100;
  if (sfx) {
    game.audio.play(sfx, { volume });
  }
}

export async function getActorSheetHeaderButtons(sheet, buttons) {
  if (sheet?.actor?.isOwner) {
    buttons.unshift({
      class: "rhym-turn-cue-button",
      icon: " fa-solid fa-music-note",
      label: "Rhym",
      onclick: async () => {
        await updateActorDataDialog({ actor: sheet.actor });
      },
    });
    return buttons;
  }
}

export async function updateActorDataDialog({ actor }) {
  const existing = actor?.getFlag(MODULE_ID, "turn-cue");

  const sfx = existing?.sfx ?? "";
  const volume = existing?.volume ?? 50;
  const res = await foundry.applications.api.DialogV2.input({
    window: {
      title: game.i18n.format("rhym.menu.turn-cue.title", {
        name: actor?.name,
      }),
    },
    content: `
    <div class="form-group">
        <label for="sfx">${game.i18n.localize("AMBIENT_SOUND.SECTIONS.SOURCE")}</label>
        <file-picker type="audio" value="${sfx}" name="sfx">
        </div>
    <div class="form-group">
        <label for="imagePath">${game.i18n.localize("AMBIENT_SOUND.SECTIONS.VOLUME")}</label>
        <range-picker name="volume" min="1" max="100" step="1" value="${volume}">
        </div>`,
    ok: {
      label: "EFFECT.Submit",
    },
  });
  if (res) {
    actor.setFlag(MODULE_ID, "turn-cue", res);
    ui.notifications.info("Updated");
  }
}
