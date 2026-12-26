import { Px } from "./Heading";
import ToolsBoard from "./ToolsBoard";

export default function ToolsStory() {
  return (
    <div className="ts">
      <p className="kicker"><span aria-hidden="true">[ 02 ]</span> Tools</p>
      <div className="ts-text">
        <h2 id="heading-tools" className="display">I never stopped <Px>trying tools.</Px></h2>
        <p className="ts-body">From Turbo C and BlueStacks to Claude Code. Years of it built my technical intuition, so a new tool feels familiar.</p>
      </div>
      <ToolsBoard />
    </div>
  );
}
