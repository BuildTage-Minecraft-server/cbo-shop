"use client";

import { useActionState, useEffect, useId, useState } from "react";
import type { ChangeEvent } from "react";
import { SkinPreview } from "@/entities/player";
import { cn } from "@/shared/lib";
import { isSkinSize, SKIN_MAX_BYTES } from "@/shared/lib/skin";
import type { SkinModel } from "@/shared/lib/skin";
import { Button, buttonStyles, Panel, PixelIcon } from "@/shared/ui";
import { changeSkinAction } from "../api/change-skin";
import { initialSkinState } from "../model/state";

type Props = {
  name: string;
  skinUrl: string | null;
  skinModel: SkinModel;
  unavailable: boolean;
};

const MODELS: ReadonlyArray<{ value: SkinModel; label: string; hint: string }> = [
  { value: "classic", label: "Обычная", hint: "Руки 4 пикселя, как у Стива" },
  { value: "slim", label: "Тонкая", hint: "Руки 3 пикселя, как у Алекс" },
];

const labelClass = "font-display text-sm font-medium uppercase tracking-wider text-muted";

export function SkinEditor({ name, skinUrl, skinModel, unavailable }: Props) {
  const inputId = useId();
  const [state, formAction, pending] = useActionState(changeSkinAction, initialSkinState);
  const [model, setModel] = useState<SkinModel>(skinModel);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [problem, setProblem] = useState<string | null>(null);

  useEffect(() => {
    if (!file) {
      setPreview(null);
      setProblem(null);
      return;
    }
    if (file.type !== "image/png") {
      setPreview(null);
      setProblem("Нужен файл в формате PNG.");
      return;
    }
    if (file.size > SKIN_MAX_BYTES) {
      setPreview(null);
      setProblem("Файл больше 128 КБ.");
      return;
    }

    let active = true;
    const url = URL.createObjectURL(file);
    const probe = new Image();
    probe.onload = () => {
      if (!active) return;
      if (isSkinSize(probe.naturalWidth, probe.naturalHeight)) {
        setPreview(url);
        setProblem(null);
      } else {
        setPreview(null);
        setProblem("Нужен PNG 64×64 или 64×32 пикселя.");
      }
    };
    probe.onerror = () => {
      if (!active) return;
      setPreview(null);
      setProblem("Не удалось прочитать файл. Нужен PNG со скином.");
    };
    probe.src = url;

    return () => {
      active = false;
      URL.revokeObjectURL(url);
    };
  }, [file]);

  useEffect(() => {
    if (state.ok) setFile(null);
  }, [state]);

  function onFileChange(event: ChangeEvent<HTMLInputElement>) {
    setFile(event.target.files?.[0] ?? null);
  }

  const dirty = file !== null || (skinUrl !== null && model !== skinModel);
  const canSave = !unavailable && !pending && dirty && problem === null;
  const message = state.message !== null && !(state.ok && dirty) ? state.message : null;
  const caption = unavailable
    ? "Скин сейчас недоступен. Попробуйте обновить страницу позже."
    : preview
      ? "Предпросмотр. Скин ещё не сохранён."
      : skinUrl === null
        ? "Скин не загружен, в игре будет стандартный."
        : null;

  return (
    <Panel accent="orange" className="p-5 sm:p-6">
      <h2 className="font-display text-2xl font-semibold uppercase tracking-wide text-white">Скин</h2>

      <div className="relative mt-5 overflow-hidden border border-line bg-ink/70">
        <div aria-hidden="true" className="pixel-grid pointer-events-none absolute inset-0" />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(14rem_16rem_at_50%_60%,rgb(185_70_127/0.28),transparent_70%)]"
        />
        <SkinPreview src={preview ?? skinUrl} model={model} name={name} className="relative px-3 pb-3 pt-6" />
        <div aria-hidden="true" className="relative h-2 border-t border-line-strong bg-surface-2" />
      </div>
      <p className="mt-3 text-center text-xs leading-5 text-muted">Перетащите модель мышью, чтобы повернуть её.</p>
      <p className="min-h-5 text-center text-xs leading-5 text-body">{caption}</p>

      <form action={formAction} className="mt-3 flex flex-col gap-5">
        <fieldset disabled={unavailable} className="flex flex-col gap-2">
          <legend className={cn(labelClass, "mb-2")}>Модель рук</legend>
          <div className="grid grid-cols-2 gap-2">
            {MODELS.map((option) => (
              <label
                key={option.value}
                className={cn(
                  "flex cursor-pointer flex-col gap-1 border bg-surface px-3 py-2.5 transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-accent",
                  model === option.value ? "border-accent" : "border-line-strong hover:border-muted",
                )}
              >
                <input
                  type="radio"
                  name="model"
                  value={option.value}
                  checked={model === option.value}
                  onChange={() => setModel(option.value)}
                  className="sr-only"
                />
                <span className="font-display text-base font-semibold uppercase tracking-wide text-white">{option.label}</span>
                <span className="text-xs leading-4 text-muted">{option.hint}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <div className="flex flex-col gap-2">
          <span className="relative flex">
            <input
              id={inputId}
              name="skin"
              type="file"
              accept="image/png"
              disabled={unavailable}
              onChange={onFileChange}
              className="peer sr-only"
            />
            <label
              htmlFor={inputId}
              className={cn(
                buttonStyles({ variant: "secondary" }),
                "w-full peer-focus-visible:[clip-path:none] peer-focus-visible:outline-2 peer-focus-visible:outline-offset-4 peer-focus-visible:outline-accent peer-disabled:cursor-not-allowed peer-disabled:opacity-55",
              )}
            >
              <PixelIcon name="plus" />
              Загрузить скин
            </label>
          </span>
          <p className="truncate text-center text-sm text-body">{file ? file.name : "Файл не выбран"}</p>
          <p className="text-center text-xs leading-5 text-muted">PNG 64×64 или 64×32 пикселя, до 128 КБ.</p>
          {problem ? (
            <p role="alert" className="text-center text-sm text-hud-red">
              {problem}
            </p>
          ) : null}
        </div>

        <div className="flex flex-col gap-3">
          <Button type="submit" name="intent" value="save" icon="shirt" disabled={!canSave} className="w-full">
            {pending ? "Сохраняем..." : "Сохранить скин"}
          </Button>
          <Button
            type="submit"
            name="intent"
            value="reset"
            variant="ghost"
            disabled={unavailable || pending || skinUrl === null}
            className="w-full border border-hud-red/50 text-hud-red hover:bg-hud-red/10 hover:text-hud-red"
          >
            Сбросить скин
          </Button>
        </div>

        {message ? (
          <p
            role={state.ok ? "status" : "alert"}
            className={cn("text-center text-sm", state.ok ? "text-hud-green" : "text-hud-red")}
          >
            {message}
          </p>
        ) : null}
      </form>
    </Panel>
  );
}
