"use client";

import { useFormat } from "@/lib/client/format";
import { useT } from "@/lib/i18n";
import type { RideView } from "@/lib/schemas";

type Receipt = NonNullable<RideView["receipt"]>;

export function ReceiptCard({ receipt, split }: { receipt: Receipt; split?: RideView["split"] }) {
  const t = useT();
  const f = useFormat();
  const rows: [string, string][] = [
    [t("receipt.number"), receipt.receiptNo],
    [t("receipt.company"), receipt.company],
    [t("receipt.orgNr"), receipt.orgNr],
    [t("receipt.vehicle"), receipt.vehicleReg],
    [t("receipt.driver"), receipt.driverName],
    [t("receipt.pickup"), f.dateTime(receipt.pickupAt)],
    [t("receipt.dropoff"), f.dateTime(receipt.dropoffAt)],
    [t("receipt.from"), receipt.fromAddress],
    [t("receipt.to"), receipt.toAddress],
    [t("receipt.distance"), t("common.km", { n: receipt.distanceKm })],
  ];
  // A printed slip: paper in both themes, torn at the ends (see .receipt-paper in globals.css).
  return (
    <div className="receipt-paper text-sm">
      <dl className="flex flex-col gap-2 px-5 pb-4 pt-6">
        {rows.map(([k, v]) => (
          <div key={k} className="flex justify-between gap-4">
            <dt className="shrink-0 text-[#4a566b]">{k}</dt>
            <dd className="text-right font-medium">{v}</dd>
          </div>
        ))}
      </dl>
      <dl className="flex flex-col gap-2 border-t border-dashed border-[#8d97a8] px-5 pb-6 pt-4">
        <div className="flex justify-between">
          <dt>{t("receipt.fare")}</dt>
          <dd className="font-semibold tabular-nums">{f.kr(receipt.fareSEK)}</dd>
        </div>
        <div className="flex justify-between text-[#4a566b]">
          <dt>{t("receipt.vat")}</dt>
          <dd className="tabular-nums">{receipt.vatSEK.toFixed(2).replace(".", ",")} kr</dd>
        </div>
        <div className="flex justify-between">
          <dt>{t("receipt.tip")}</dt>
          <dd className="tabular-nums">{f.kr(receipt.tipSEK)}</dd>
        </div>
        {split && (
          <>
            <div className="flex justify-between">
              <dt>{t("receipt.vidarePaid")}</dt>
              <dd className="tabular-nums">{f.kr(split.vidarePaysSEK)}</dd>
            </div>
            <div className="flex justify-between">
              <dt>{t("receipt.fee")}</dt>
              <dd className="tabular-nums">{f.kr(split.vidareFeeSEK)}</dd>
            </div>
            <div className="flex justify-between items-baseline pt-2 text-base font-bold">
              <dt>{t("receipt.youPaid")}</dt>
              <dd className="font-display text-2xl font-extrabold">{f.kr(split.userPaysSEK)}</dd>
            </div>
          </>
        )}
      </dl>
    </div>
  );
}
