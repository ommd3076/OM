import { Px } from "./Heading";
import ToolsBoard from "./ToolsBoard";

export default function ToolsStory() {
  return (
    <div className="ts">
      <p className="kicker"><span aria-hidden="true">[ 02 ]</span> Tools</p>
      <div className="ts-text">
        <h2 id="heading-tools" className="display">The tools change. <Px>The hands remember.</Px></h2>
        <p className="ts-body">Turbo C. BlueStacks, one setting at a time. By the time AI came, I already knew how to learn a machine.</p>
      </div>
      <ToolsBoard />
    </div>
  );
}
