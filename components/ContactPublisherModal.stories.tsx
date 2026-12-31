import { Meta, StoryObj } from "@storybook/nextjs-vite";
import { HttpResponse, delay, http } from "msw";
import { expect, within } from "storybook/test";
import ContactPublisherModal from "@/components/ContactPublisherModal";
import { Node } from "@/src/api/generated";
import { CAPI } from "@/src/mocks/apibase";

const meta: Meta<typeof ContactPublisherModal> = {
  title: "Components/ContactPublisherModal",
  component: ContactPublisherModal,
  args: {
    open: true,
    onClose: () => {},
    nodeVersion: { node_id: "example-node", version: "1.2.3" },
  },
};

export default meta;
type Story = StoryObj<typeof ContactPublisherModal>;

const repository = "https://github.com/example/example-node";
const publisher = { id: "example-publisher", name: "Example Publisher" };

const nodeResponse = (node: Node) =>
  http.get(CAPI("/nodes/example-node"), () => HttpResponse.json({ id: "example-node", ...node }));

const dialog = (canvasElement: HTMLElement) =>
  within(canvasElement.ownerDocument.body).findByRole("dialog");

export const WithRepository: Story = {
  parameters: { msw: { handlers: [nodeResponse({ repository, publisher })] } },
  play: async ({ canvasElement }) => {
    const shown = within(await dialog(canvasElement));
    await expect(await shown.findByText("Contact Publisher: Example Publisher")).toBeVisible();
    await expect(shown.getByRole("link", { name: "Open Issue on GitHub" })).toHaveAttribute(
      "href",
      expect.stringContaining(`${repository}/issues/new?title=`),
    );
  },
};

export const PublisherWithoutName: Story = {
  parameters: {
    msw: { handlers: [nodeResponse({ repository, publisher: { id: publisher.id } })] },
  },
  play: async ({ canvasElement }) => {
    const shown = within(await dialog(canvasElement));
    await expect(await shown.findByText("Contact Publisher: example-publisher")).toBeVisible();
  },
};

export const WithoutRepository: Story = {
  parameters: { msw: { handlers: [nodeResponse({ publisher })] } },
  play: async ({ canvasElement }) => {
    const shown = within(await dialog(canvasElement));
    await expect(await shown.findByText("No repository URL available for this node")).toBeVisible();
    await expect(shown.queryByRole("link")).toBeNull();
  },
};

export const Loading: Story = {
  parameters: {
    msw: {
      handlers: [
        http.get(CAPI("/nodes/example-node"), async () => {
          await delay("infinite");
        }),
      ],
    },
  },
  play: async ({ canvasElement }) => {
    const shown = within(await dialog(canvasElement));
    await expect(await shown.findByRole("status")).toBeVisible();
  },
};

export const NodeRequestFails: Story = {
  parameters: {
    msw: {
      handlers: [
        http.get(CAPI("/nodes/example-node"), () =>
          HttpResponse.json({ message: "Node not found" }, { status: 404 }),
        ),
      ],
    },
  },
  play: async ({ canvasElement }) => {
    const shown = within(await dialog(canvasElement));
    await expect(await shown.findByText("Error loading node details")).toBeVisible();
    await expect(shown.queryByText("No repository URL available for this node")).toBeNull();
  },
};
