import type { AppBodyProps } from "@/features/apps/types";
import { AdChannelApp } from "@/features/apps/shared/AdChannelApp";

export default function SnapchatApp(props: AppBodyProps) {
  return <AdChannelApp channel="snapchat" {...props} />;
}
