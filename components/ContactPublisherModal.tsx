import { Button, Modal, Spinner } from "flowbite-react";
import Link from "next/link";
import { FaGithub } from "react-icons/fa";
import { NodeVersion, useGetNode } from "@/src/api/generated";
import { useNextTranslation } from "@/src/hooks/i18n";

export default function ContactPublisherModal({
  nodeVersion: nv,
  open,
  onClose,
}: {
  nodeVersion?: NodeVersion;
  open: boolean;
  onClose: () => void;
}) {
  const { t } = useNextTranslation();
  const { data: node, isLoading: isNodeLoading } = useGetNode(
    nv?.node_id ?? "",
    {},
    { query: { enabled: !!nv } },
  );

  if (!nv) return null;

  const body = () => {
    if (isNodeLoading) return <Spinner className="w-4 h-4" />;
    if (!node) {
      return <p className="text-gray-500 dark:text-gray-400">{t("Error loading node details")}</p>;
    }
    if (!node.repository) {
      return (
        <p className="text-gray-500 dark:text-gray-400">
          {t("No repository URL available for this node")}
        </p>
      );
    }
    return (
      <div className="space-y-2">
        <p className="text-gray-500 dark:text-gray-400">
          {t("You can contact the publisher via GitHub:")}
        </p>
        <Link
          href={`${node.repository}/issues/new?title=${encodeURIComponent(t("Issue with Node Version {{nodeId}}@{{version}}", { nodeId: nv.node_id, version: nv.version }))}&body=${encodeURIComponent(t("Node Version: {{nodeId}}@{{version}}\n\nPlease describe the issue or request you have regarding this node version.", { nodeId: nv.node_id, version: nv.version }))}`}
          className="text-blue-600 hover:underline space-x-2"
          target="_blank"
          rel="noopener noreferrer"
        >
          <FaGithub className="inline mr-2" />
          {t("Open Issue on GitHub")}
        </Link>
      </div>
    );
  };

  return (
    <Modal show={open} onClose={onClose} dismissible>
      <Modal.Header>
        {t("Contact Publisher: {{name}}", {
          name: node?.publisher?.name || node?.publisher?.id,
        })}
      </Modal.Header>
      <Modal.Body>{body()}</Modal.Body>
      <Modal.Footer>
        <Button onClick={onClose}>{t("Close")}</Button>
      </Modal.Footer>
    </Modal>
  );
}
