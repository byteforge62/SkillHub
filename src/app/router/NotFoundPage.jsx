import { Link } from "react-router-dom";
import { Compass } from "lucide-react";

import Button from "@/components/ui/Button";
import EmptyState from "@/components/ui/EmptyState";

const NotFoundPage = () => (
  <div className="container-narrow py-32">
    <EmptyState
      icon={Compass}
      title="This page doesn't exist"
      description="The address may have changed. Start from the landing page or jump back into your workspace."
      action={
        <div className="flex flex-wrap justify-center gap-3">
          <Button as={Link} to="/">
            Back to SkillHub
          </Button>
          <Button as={Link} to="/dashboard" variant="secondary">
            Go to workspace
          </Button>
        </div>
      }
    />
  </div>
);

export default NotFoundPage;
