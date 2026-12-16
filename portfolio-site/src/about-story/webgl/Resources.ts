import * as THREE from 'three';
import { GLTFLoader, type GLTF } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import { EventEmitter } from './EventEmitter';

export interface ResourceSource {
  name: string;
  type: 'gltfModel' | 'texture' | 'cubeTexture';
  path: string | string[];
}

export const WEBGL_SOURCES: ResourceSource[] = [
  {
    name: 'environmentMapTexture',
    type: 'cubeTexture',
    path: [
      '/textures/px.jpeg',
      '/textures/px.jpeg',
      '/textures/px.jpeg',
      '/textures/px.jpeg',
      '/textures/px.jpeg',
      '/textures/px.jpeg',
    ],
  },
  { name: 'HandsPhone', type: 'gltfModel', path: '/models/HandsPhone.glb' },
  { name: 'AssetsPhoneScene', type: 'gltfModel', path: '/models/AssetsPhoneScene.glb' },
  { name: 'Book', type: 'gltfModel', path: '/models/BookRiggedwithTexture.glb' },
  { name: 'Pill3', type: 'gltfModel', path: '/models/Pills3.glb' },
  { name: 'Pill2', type: 'gltfModel', path: '/models/Pills2.glb' },
  { name: 'Pill1', type: 'gltfModel', path: '/models/Pills.glb' },
  { name: 'Rope', type: 'gltfModel', path: '/models/Rope.glb' },
  { name: 'LampScene', type: 'gltfModel', path: '/models/SceneLamp.glb' },
  { name: 'IntroScene', type: 'gltfModel', path: '/models/IntroScene2.glb' },
  { name: 'CanCoffee', type: 'gltfModel', path: '/models/CanCoffee2.glb' },
  { name: 'Butterfly', type: 'gltfModel', path: '/models/Butterfly.glb' },
  { name: 'womanScene', type: 'gltfModel', path: '/models/SceneWoman.glb' },
];

export interface LoadedItems {
  environmentMapTexture: THREE.CubeTexture;
  HandsPhone: GLTF;
  AssetsPhoneScene: GLTF;
  Book: GLTF;
  Pill3: GLTF;
  Pill2: GLTF;
  Pill1: GLTF;
  Rope: GLTF;
  LampScene: GLTF;
  IntroScene: GLTF;
  CanCoffee: GLTF;
  Butterfly: GLTF;
  womanScene: GLTF;
  [key: string]: unknown;
}

export class Resources extends EventEmitter {
  sources: ResourceSource[];
  items: LoadedItems = {} as LoadedItems;
  toLoad: number;
  loaded = 0;
  private dracoLoader!: DRACOLoader;
  private gltfLoader!: GLTFLoader;
  private textureLoader!: THREE.TextureLoader;
  private cubeTextureLoader!: THREE.CubeTextureLoader;
  private destroyed = false;

  constructor(sources: ResourceSource[] = WEBGL_SOURCES) {
    super();
    this.sources = sources;
    this.toLoad = sources.length;
    this.setLoaders();
    this.startLoading();
  }

  private setLoaders(): void {
    this.dracoLoader = new DRACOLoader();
    this.dracoLoader.setDecoderPath('/draco/');
    this.gltfLoader = new GLTFLoader();
    this.gltfLoader.setDRACOLoader(this.dracoLoader);
    this.textureLoader = new THREE.TextureLoader();
    this.cubeTextureLoader = new THREE.CubeTextureLoader();
  }

  private startLoading(): void {
    for (const source of this.sources) {
      if (source.type === 'gltfModel' && typeof source.path === 'string') {
        this.gltfLoader.load(
          source.path,
          (file) => this.sourceLoaded(source, file),
          undefined,
          (err) => {
            console.error(`Failed loading GLTF ${source.name}:`, err);
            this.sourceLoaded(source, { scene: new THREE.Group(), animations: [] });
          },
        );
      } else if (source.type === 'texture' && typeof source.path === 'string') {
        this.textureLoader.load(
          source.path,
          (file) => {
            file.colorSpace = THREE.SRGBColorSpace;
            this.sourceLoaded(source, file);
          },
          undefined,
          () => this.sourceLoaded(source, new THREE.Texture()),
        );
      } else if (source.type === 'cubeTexture' && Array.isArray(source.path)) {
        this.cubeTextureLoader.load(
          source.path,
          (file) => this.sourceLoaded(source, file),
          undefined,
          () => this.sourceLoaded(source, new THREE.CubeTexture()),
        );
      }
    }
  }

  private sourceLoaded(source: ResourceSource, file: unknown): void {
    if (this.destroyed) return;
    this.items[source.name] = file;
    this.loaded += 1;
    if (this.loaded === this.toLoad) {
      this.trigger('ready');
    }
  }

  destroy(): void {
    this.destroyed = true;
    this.dracoLoader.dispose();
  }
}
