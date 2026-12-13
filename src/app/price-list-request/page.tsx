import type { Metadata } from "next";
import { isRequestBrand, isRequestTopic, topicMessage } from "@/lib/request";
import { RequestForm } from "./RequestForm";

export const metadata: Metadata = { title: "Price list request · MyCones" };

export default async function PriceListRequestPage({
  searchParams,
}: {
  searchParams: Promise<{ brand?: string; topic?: string }>;
}) {
  const { brand, topic } = await searchParams;
  const initial = isRequestBrand(brand) ? brand : "raw";
  const message = isRequestTopic(topic) ? topicMessage(topic) : "";
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <RequestForm key={`${initial}-${topic ?? ""}`} initialBrand={initial} initialMessage={message} />
    </div>
  );
}
