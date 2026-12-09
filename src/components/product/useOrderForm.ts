"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { PHONE_FIELD_ID, type FormField, type ProductContent } from "@/lib/content-types";
import { validateOrder, type OrderErrors, type OrderInput } from "@/lib/order";
import { normalizePhone } from "@/lib/phone";
import { getAttribution } from "@/lib/attribution";
import { rememberOrder } from "@/lib/pixel-events";
import type { Product } from "@/lib/products";

export const PHONE_ERROR = "المرجو إدخال رقم هاتف مغربي صحيح (مثال: 0612345678)";

/** Messages en français pour les pages en français (le serveur et la validation répondent en arabe) */
const FR_ERRORS: Record<string, string> = {
  phone: "Merci d'entrer un numéro marocain valide (ex. : 0612345678).",
  name: "Merci d'entrer votre nom complet.",
  city: "Merci d'entrer votre ville.",
  address: "Merci d'entrer votre adresse.",
  size: "Merci de choisir une taille.",
};
const FR_FIELD = "Merci de remplir ce champ.";
const FR_FORM = "Une erreur est survenue, merci de réessayer.";

function toFrench(errors: OrderErrors): OrderErrors {
  const out: OrderErrors = {};
  for (const [k, v] of Object.entries(errors)) {
    if (v) out[k] = k === "form" ? FR_FORM : (FR_ERRORS[k] ?? FR_FIELD);
  }
  return out;
}

/**
 * Logique du formulaire de commande, sans mise en page : chaque design l'habille à sa façon.
 * Téléphone normalisé (chiffres arabes, espaces…), validation commune, envoi puis page merci.
 */
export function useOrderForm(product: Product, content: ProductContent, offerId: string) {
  const router = useRouter();
  const [values, setValues] = useState<Record<string, string>>({});
  const [size, setSizeState] = useState<string | undefined>();
  const [honeypot, setHoneypot] = useState("");
  const [errors, setRawErrors] = useState<OrderErrors>({});
  const fr = content.lang === "fr";
  const setErrors = (next: OrderErrors | ((old: OrderErrors) => OrderErrors)) =>
    setRawErrors((old) => {
      const v = typeof next === "function" ? next(old) : next;
      return fr ? toFrench(v) : v;
    });
  const [sending, setSending] = useState(false);

  function update(field: FormField, value: string) {
    const v = field.kind === "phone" ? value.replace(/[^\d٠-٩۰-۹+\s]/g, "") : value;
    setValues((old) => ({ ...old, [field.id]: v }));
    if (errors[field.id] && (field.kind !== "phone" || normalizePhone(v))) {
      setErrors((e) => ({ ...e, [field.id]: undefined }));
    }
  }

  /** Contrôle du téléphone dès que la cliente quitte le champ */
  function checkPhone(field: FormField, value: string) {
    const v = value.trim();
    if (field.kind === "phone" && v) {
      setErrors((old) => ({ ...old, [field.id]: normalizePhone(v) ? undefined : PHONE_ERROR }));
    }
  }

  function setSize(s: string) {
    setSizeState(s);
    setErrors((e) => ({ ...e, size: undefined }));
  }

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (sending) return;
    const phone = values[PHONE_FIELD_ID] ? normalizePhone(values[PHONE_FIELD_ID]) : "";
    const order: OrderInput = {
      slug: product.slug,
      metal: product.metal,
      size,
      offer: offerId,
      values: { ...values, [PHONE_FIELD_ID]: phone ?? values[PHONE_FIELD_ID] ?? "" },
    };
    const found = validateOrder(order, content);
    if ((values[PHONE_FIELD_ID] && phone === null) || found[PHONE_FIELD_ID]) found[PHONE_FIELD_ID] = PHONE_ERROR;
    setErrors(found);
    if (Object.keys(found).length > 0) {
      e.currentTarget.querySelector<HTMLElement>(`[name="${Object.keys(found)[0]}"]`)?.focus();
      return;
    }

    setSending(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...order, website: honeypot, attribution: getAttribution() }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrors(data.errors ?? { form: "وقع خطأ، المرجو المحاولة مرة أخرى." });
        setSending(false);
        return;
      }
      const offer = content.offers.find((o) => o.id === offerId) ?? content.offers[0];
      rememberOrder(data.ref, {
        id: content.sku || product.slug,
        name: `${content.type} ${content.name}`,
        value: offer.price,
        quantity: offer.qty,
      }, phone ?? "");
      router.push(`/merci/?ref=${encodeURIComponent(data.ref)}${fr ? "&l=fr" : ""}`);
    } catch {
      setErrors({ form: "وقع خطأ في الاتصال، المرجو المحاولة مرة أخرى." });
      setSending(false);
    }
  }

  return { values, size, setSize, honeypot, setHoneypot, errors, sending, update, checkPhone, submit };
}
