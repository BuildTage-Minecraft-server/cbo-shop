"use client";

import { useActionState, useEffect, useId, useState } from "react";
import type { ChangeEvent } from "react";
import { SkinPreview } from "@/entities/player";
import { cn } from "@/shared/lib";
import { isSkinSize, SKIN_MAX_BYTES } from "@/shared/lib/skin";
import type { SkinModel } from "@/shared/lib/skin";
import { Button, buttonStyles, Panel, PixelIcon } from "@/shared/ui";
import { changeSkinAction } from "../api/change-skin";
import { detectSkinModel } from "../lib/detect-slim";
import { initialSkinState } from "../model/state";

type Props = {
  name: string;
  skinUrl: string | null;
  skinModel: SkinModel;
  unavailable: boolean;
};

export function SkinEditor({ name, skinUrl, skinModel, unavailable }: Props) {
  const inputId = useId();
  const [state, formAction, pending] = useActionState(changeSkinAction, initialSkinState);
  const [detected, setDetected] = useState<SkinModel>(skinModel);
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
        setDetected(detectSkinModel(probe));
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

  const dirty = file !== null;
  const model = preview ? detected : skinModel;
  const canSave = !unavailable && !pending && preview !== null && problem === null;
  const showReset = skinUrl !== null && preview === null;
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

      <form action={formAction} className="mt-3 flex flex-col gap-4">
        <input type="hidden" name="model" value={model} />

        <div className="relative flex flex-col gap-2">
          <input
            id={inputId}
            name="skin"
            type="file"
            accept="image/png"
            disabled={unavailable}
            onChange={onFileChange}
            className="peer sr-only"
          />

          {preview ? (
            <Button type="submit" name="intent" value="save" icon="shirt" disabled={!canSave} className="w-full">
              {pending ? "Сохраняем..." : "Сохранить скин"}
            </Button>
          ) : (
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
          )}

          <p className="truncate text-center text-sm text-body">{file ? file.name : "Файл не выбран"}</p>

          {preview ? (
            <label
              htmlFor={inputId}
              className="cursor-pointer text-center text-xs leading-5 text-muted underline underline-offset-4 hover:text-white peer-focus-visible:outline-2 peer-focus-visible:outline-offset-4 peer-focus-visible:outline-accent"
            >
              Выбрать другой файл
            </label>
          ) : (
            <p className="text-center text-xs leading-5 text-muted">PNG 64×64 или 64×32 пикселя, до 128 КБ.</p>
          )}

          {problem ? (
            <p role="alert" className="text-center text-sm text-hud-red">
              {problem}
            </p>
          ) : null}
        </div>

        {showReset ? (
          <button
            type="submit"
            name="intent"
            value="reset"
            disabled={unavailable || pending}
            className="mx-auto cursor-pointer text-sm text-hud-red underline underline-offset-4 hover:text-white disabled:cursor-not-allowed disabled:opacity-55"
          >
            Сбросить скин
          </button>
        ) : null}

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
