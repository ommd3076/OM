import { Environment } from './Environment';
import { PhoneScene } from './scenes/PhoneScene';
import { TunnelScene } from './scenes/TunnelScene';
import { CansScene } from './scenes/CansScene';
import { LampScene } from './scenes/LampScene';
import { WomanScene } from './scenes/WomanScene';
import { FollowPathScene } from './scenes/FollowPathScene';
import { HeroIntroScene } from './scenes/HeroIntroScene';
import { BookScene } from './scenes/BookScene';
import type { Experience } from './Experience';

export class World {
  private app: Experience;
  private isReady = false;
  phoneScene?: PhoneScene;
  tunnelScene?: TunnelScene;
  cansScene?: CansScene;
  lampScene?: LampScene;
  womanScene?: WomanScene;
  followPathScene?: FollowPathScene;
  heroIntroScene?: HeroIntroScene;
  bookScene?: BookScene;
  env?: Environment;

  constructor(app: Experience) {
    this.app = app;
    this.app.resources.on('ready', () => {
      this.phoneScene = new PhoneScene(this.app);
      this.tunnelScene = new TunnelScene(this.app);
      this.cansScene = new CansScene(this.app);
      this.lampScene = new LampScene(this.app);
      this.womanScene = new WomanScene(this.app);
      this.followPathScene = new FollowPathScene(this.app);
      this.heroIntroScene = new HeroIntroScene(this.app);
      this.bookScene = new BookScene(this.app);
      this.env = new Environment(this.app.scene, this.app.resources, this.app.isSoftwareGl);
      this.isReady = true;
    });
  }

  hasVisibleScene(): boolean {
    if (!this.isReady) return false;
    return Boolean(
      this.heroIntroScene?.group.visible ||
        this.tunnelScene?.group.visible ||
        this.cansScene?.group.visible ||
        this.lampScene?.group.visible ||
        this.phoneScene?.group.visible ||
        this.followPathScene?.group.visible ||
        this.womanScene?.group.visible ||
        this.bookScene?.group.visible,
    );
  }

  update(elapsedMs: number, deltaMs: number): void {
    if (!this.isReady) return;
    if (this.phoneScene?.group.visible) this.phoneScene.update(deltaMs);
    if (this.cansScene?.group.visible) this.cansScene.update();
    if (this.lampScene?.group.visible) this.lampScene.update(elapsedMs);
    if (this.followPathScene?.group.visible) this.followPathScene.onUpdate(elapsedMs);
    if (this.womanScene?.group.visible) this.womanScene.update();
    if (this.heroIntroScene?.group.visible) this.heroIntroScene.update(elapsedMs);
    if (this.bookScene?.group.visible) this.bookScene.update(deltaMs);
  }

  destroy(): void {
    this.heroIntroScene?.destroy();
    this.cansScene?.destroy();
    this.phoneScene?.destroy();
  }
}
