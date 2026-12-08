import { Boxes, Database, Inbox, Monitor, Network, Server, ShieldCheck } from "lucide-react";

/**
 * One icon per node category, shared by the 2D map and the studio library so a
 * server always reads as a server and a database always reads as a database.
 * Anything unexpected falls back to a generic network glyph.
 */
const NODE_ICON_BY_CATEGORY = {
  client: Monitor,
  server: Server,
  database: Database,
  queue: Inbox,
  security: ShieldCheck,
  container: Boxes,
};

const NodeGlyph = ({ category, size = 13, className }) => {
  const Icon = NODE_ICON_BY_CATEGORY[category] || Network;

  return <Icon size={size} className={className} aria-hidden="true" />;
};

export default NodeGlyph;
