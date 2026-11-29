import { Link, useParams } from "react-router-dom";
import { Wrench } from "lucide-react";

import Button from "@/components/ui/Button";
import EmptyState from "@/components/ui/EmptyState";

import { toolComponents } from "./toolComponentMap";

export const ToolRoute = () => {
  const { toolId } = useParams();
  const ToolComponent = toolComponents[toolId];

  if (!ToolComponent) {
    return (
      <div className="container-narrow pt-32 pb-24">
        <EmptyState
          icon={Wrench}
          title="That tool doesn't exist"
          description="The tool may have been renamed. Everything currently available is listed in the tools library."
          action={
            <Button as={Link} to="/tools">
              Back to tools
            </Button>
          }
        />
      </div>
    );
  }

  return <ToolComponent />;
};

export default ToolRoute;
