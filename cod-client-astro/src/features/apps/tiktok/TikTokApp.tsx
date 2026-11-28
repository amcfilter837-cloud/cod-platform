import type { AppBodyProps } from "@/features/apps/types";
import { AdChannelApp } from "@/features/apps/shared/AdChannelApp";

export default function TikTokApp(props: AppBodyProps) {
  return <AdChannelApp channel="tiktok" {...props} />;
}
