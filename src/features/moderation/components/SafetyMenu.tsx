import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { FaBan, FaFlag } from "react-icons/fa";
import ActionMenu, {
  type ActionMenuItem,
} from "@/shared/components/ActionMenu/ActionMenu";
import ConfirmDialog from "@/shared/components/ConfirmDialog/ConfirmDialog";
import { useToastStore } from "@/shared/store/toastStore";
import { getApiError } from "@/core/api/errors";
import { useSocialFeedStore } from "@/features/social/store/socialFeedStore";
import { useBlockStore } from "../store/blockStore";
import ReportDialog from "./ReportDialog";
import { REPORT_LABELS, type ReportTarget } from "../types/moderation";

interface SafetyMenuProps {
  username: string;
  postId?: string;
  commentId?: string;
  leadingItems?: ActionMenuItem[];
  variant?: "plain" | "outline";
}

function reportTargetFor(
  username: string,
  postId?: string,
  commentId?: string,
): ReportTarget {
  if (commentId) return { kind: "comment", commentId };
  if (postId) return { kind: "post", postId };
  return { kind: "user", username };
}

function isOnBlockedContent(pathname: string, username: string): boolean {
  const target = username.toLowerCase();
  const path = pathname.toLowerCase();
  if (path === `/u/${target}` || path.startsWith(`/u/${target}/`)) return true;
  if (!path.startsWith("/p/")) return false;
  const current = useSocialFeedStore.getState().currentPost;
  return current?.user.username.toLowerCase() === target;
}

function SafetyMenu({
  username,
  postId,
  commentId,
  leadingItems = [],
  variant = "plain",
}: SafetyMenuProps) {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const block = useBlockStore((s) => s.block);
  const purge = useBlockStore((s) => s.purge);
  const [reportTarget, setReportTarget] = useState<ReportTarget | null>(null);
  const [confirmingBlock, setConfirmingBlock] = useState(false);
  const [blocking, setBlocking] = useState(false);

  const handleBlock = async () => {
    setBlocking(true);
    const leave = isOnBlockedContent(pathname, username);
    try {
      await block(username);
    } catch (err) {
      setBlocking(false);
      useToastStore
        .getState()
        .push({ text: getApiError(err, "Could not block user") });
      return;
    }
    useToastStore
      .getState()
      .push({ icon: <FaBan size={11} />, text: `Blocked @${username}` });
    if (leave) navigate("/home", { replace: true });
    else {
      setBlocking(false);
      setConfirmingBlock(false);
    }
    purge(username);
  };

  const target = reportTargetFor(username, postId, commentId);
  const items: ActionMenuItem[] = [
    ...leadingItems,
    {
      key: "report",
      label: REPORT_LABELS[target.kind],
      icon: <FaFlag size={11} />,
      onSelect: () => setReportTarget(target),
    },
    {
      key: "block",
      label: target.kind === "user" ? "Block user" : `Block @${username}`,
      icon: <FaBan size={11} />,
      danger: true,
      onSelect: () => setConfirmingBlock(true),
    },
  ];

  return (
    <>
      <ActionMenu items={items} variant={variant} align="left" />
      {reportTarget && (
        <ReportDialog
          target={reportTarget}
          onClose={() => setReportTarget(null)}
        />
      )}
      {confirmingBlock && (
        <ConfirmDialog
          title={`Block @${username}?`}
          description="They won't be able to see your profile or posts, and you won't see theirs. You'll also unfollow each other. They won't be notified."
          confirmLabel="Block"
          busy={blocking}
          onConfirm={() => void handleBlock()}
          onClose={() => setConfirmingBlock(false)}
        />
      )}
    </>
  );
}

export default SafetyMenu;
