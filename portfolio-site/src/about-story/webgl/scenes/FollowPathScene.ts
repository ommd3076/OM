import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Particles } from '../Particles';
import type { Experience } from '../Experience';

gsap.registerPlugin(ScrollTrigger);

const CURVE_POINTS: number[][][] = [
  [
    [-0.00311154592782259, 0.002177029848098755, 0.0009126689401455224],
    [-0.09206515550613403, 0.5775643587112427, -0.051427751779556274],
    [-0.12348183989524841, 1.1674010753631592, 0.08128628134727478],
    [-0.022784268483519554, 1.7579004764556885, 0.17525476217269897],
    [0.114987313747406, 2.3486688137054443, 0.16238676011562347],
    [0.20832279324531555, 2.9395837783813477, 0.06022590398788452],
    [0.22066287696361542, 3.530588150024414, -0.07754260301589966],
    [0.15192857384681702, 4.121654033660889, -0.1977180391550064],
    [0.02919590473175049, 4.712764263153076, -0.2616409361362457],
    [-0.10890938341617584, 5.30390739440918, -0.25376203656196594],
    [-0.22569207847118378, 5.89507532119751, -0.17899839580059052],
    [-0.29087889194488525, 6.486263275146484, -0.056729238480329514],
    [-0.2935325801372528, 7.0774664878845215, 0.08187200874090195],
    [-0.2311563491821289, 7.668682098388672, 0.20562875270843506],
    [-0.12067194283008575, 8.259905815124512, 0.2891766428947449],
    [0.015301689505577087, 8.8511381149292, 0.3162500560283661],
    [0.14901503920555115, 9.442373275756836, 0.27958476543426514],
    [0.2543618679046631, 10.033613204956055, 0.1896897554397583],
    [0.16886968910694122, 10.53024959564209, -0.0003230161964893341],
    [0.14590226113796234, 11.137243270874023, -0.0013849715469405055],
    [0.1348785012960434, 11.744720458984375, -0.002921605948358774],
    [0.12648135423660278, 12.352228164672852, -0.006941119208931923],
    [0.11948969960212708, 12.959732055664062, -0.013634244911372662],
    [0.1133134514093399, 13.567211151123047, -0.022818561643362045],
    [0.10773807018995285, 14.174652099609375, -0.03460158035159111],
    [0.10364265739917755, 14.782205581665039, -0.03823375329375267],
    [0.0995214581489563, 15.389656066894531, -0.0498630665242672],
    [0.09535790234804153, 15.996957778930664, -0.06760131567716599],
    [0.09116988629102707, 16.604148864746094, -0.08889010548591614],
    [0.08697593212127686, 17.211313247680664, -0.11104172468185425],
    [0.08279477804899216, 17.818538665771484, -0.13133147358894348],
    [0.07864492386579514, 18.425891876220703, -0.14709201455116272],
    [0.07454414665699005, 19.03338050842285, -0.15580640733242035],
    [0.0705091804265976, 19.64092254638672, -0.15519507229328156],
    [0.06655513495206833, 20.248342514038086, -0.14329414069652557],
    [0.06269493699073792, 20.85538673400879, -0.11851722002029419],
    [0.05894731357693672, 21.46164321899414, -0.07861165702342987],
    [0.05533331632614136, 22.066478729248047, -0.02120339125394821],
    [0.05284479260444641, 22.67291831970215, 0.013319794088602066],
    [0.05071808025240898, 23.2799072265625, 0.04008002579212189],
    [0.0492587648332119, 23.88726234436035, 0.05413022264838219],
    [0.048106055706739426, 24.494787216186523, 0.062341198325157166],
    [0.04695335403084755, 25.102310180664062, 0.07055214792490005],
    [0.04580065235495567, 25.709835052490234, 0.07876309752464294],
    [0.04493025317788124, 26.317405700683594, 0.08147533237934113],
    [0.04408936947584152, 26.92498779296875, 0.08361268788576126],
    [0.0432484894990921, 27.532560348510742, 0.0857500359416008],
    [0.04240760952234268, 28.14013671875, 0.08788738399744034],
    [0.04156672582030296, 28.74771499633789, 0.09002474695444107],
    [0.04083346575498581, 29.35529136657715, 0.08995618671178818],
    [0.04013419896364212, 29.962873458862305, 0.08919097483158112],
    [0.039434924721717834, 30.570453643798828, 0.08842575550079346],
    [0.038735657930374146, 31.178035736083984, 0.08766055107116699],
    [0.03803638741374016, 31.785614013671875, 0.08689533174037933],
    [0.03733711689710617, 32.39319610595703, 0.08613011240959167],
    [0.036678846925497055, 33.00077438354492, 0.08441993594169617],
    [0.036048561334609985, 33.60834884643555, 0.08206479251384735],
    [0.035418275743722916, 34.21592712402344, 0.07970964163541794],
    [0.034787990152835846, 34.82350158691406, 0.07735449820756912],
    [0.034157704561948776, 35.43107986450195, 0.07499934732913971],
    [0.03352741897106171, 36.038658142089844, 0.0726441964507103],
    [0.032897137105464935, 36.6462287902832, 0.07028906792402267],
    [0.03228708356618881, 37.25380325317383, 0.06727220118045807],
    [0.03168362379074097, 37.86137390136719, 0.06403926759958267],
    [0.03108016587793827, 38.46894454956055, 0.06080634146928787],
    [0.030476707965135574, 39.07652282714844, 0.05757341533899307],
    [0.029873251914978027, 39.6840934753418, 0.05434048920869827],
    [0.02926979959011078, 40.29166030883789, 0.05110757797956467],
    [0.028666343539953232, 40.899234771728516, 0.04787465184926987],
    [0.02805960364639759, 41.50680923461914, 0.0444132462143898],
    [0.027450526133179665, 42.1143798828125, 0.04078913852572441],
    [0.02684144861996174, 42.721946716308594, 0.03716503456234932],
    [0.02623237855732441, 43.32951354980469, 0.03354095667600632],
    [0.02562330663204193, 43.93708038330078, 0.029916875064373016],
    [0.025014229118824005, 44.544654846191406, 0.026292771100997925],
    [0.02440515160560608, 45.152225494384766, 0.022668667137622833],
    [0.023779215291142464, 45.759796142578125, 0.019061440601944923],
    [0.023130977526307106, 46.367366790771484, 0.015476536937057972],
    [0.022482743486762047, 46.97494125366211, 0.01189163327217102],
    [0.021834509447216988, 47.58250427246094, 0.008306751027703285],
    [0.02118627354502678, 48.19007873535156, 0.004721847828477621],
    [0.02053803578019142, 48.797645568847656, 0.001136943232268095],
    [0.019889799878001213, 49.40522003173828, -0.002447959966957569],
    [0.019187042489647865, 50.012786865234375, -0.00567956268787384],
    [0.018453450873494148, 50.620365142822266, -0.008711431175470352],
    [0.01771986484527588, 51.227935791015625, -0.011743280105292797],
    [0.016986273229122162, 51.835506439208984, -0.01477514673024416],
    [0.016252681612968445, 52.44308090209961, -0.017807014286518097],
    [0.015519089065492153, 53.050655364990234, -0.02083888277411461],
    [0.014692015014588833, 53.65822982788086, -0.023095954209566116],
    [0.013789808377623558, 54.265811920166016, -0.024730293080210686],
    [0.012887606397271156, 54.87338638305664, -0.02636461704969406],
    [0.011985398828983307, 55.48096466064453, -0.02799895405769348],
    [0.011083190329372883, 56.08854293823242, -0.0296332910656929],
    [0.009986291639506817, 56.69612121582031, -0.029502902179956436],
    [0.008711731992661953, 57.30369567871094, -0.02776227705180645],
    [0.007437173277139664, 57.91127395629883, -0.026021655648946762],
    [0.006162621546536684, 58.51884841918945, -0.02428104355931282],
    [0.0037917448207736015, 59.12629699707031, -0.012227075174450874],
    [0.0012849867343902588, 59.733726501464844, 0.0011051632463932037],
  ],
];

export class FollowPathScene {
  private app: Experience;
  group: THREE.Group;
  groupParticles: THREE.Group;
  particles: Particles;
  private mergedMesh!: THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>;
  private mergedClone!: THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>;
  private totalLength = 0;

  constructor(app: Experience) {
    this.app = app;
    this.group = new THREE.Group();
    this.groupParticles = new THREE.Group();
    this.app.scene.add(this.groupParticles);
    this.particles = new Particles(this.groupParticles, { particleCount: 12000 });
    this.app.scene.add(this.group);

    const curveMaterial = new THREE.ShaderMaterial({
      uniforms: {
        time: { value: 0 },
        progress: { value: 0 },
        mouseIntensity: { value: 0 },
        mouse: { value: new THREE.Vector3(-1, 0.5, -1) },
        color: { value: new THREE.Color('#ffffff') },
        color2: { value: new THREE.Color('#ffffff') },
      },
      vertexShader: `
        varying vec2 vUv;
        varying float vProgress;
        uniform float time;
        uniform float mouseIntensity;
        uniform vec3 mouse;
        void main() {
          vUv = uv;
          vProgress = smoothstep(-0.25, 1.0, sin(vUv.x * 25.0 + time * 3.0));
          vec3 pos = position;
          float maxDistance = mouseIntensity;
          float dist = length(mouse - pos);
          if (dist < maxDistance && maxDistance > 0.0) {
            vec3 dir = normalize(mouse - pos);
            dir *= (1.0 - dist / maxDistance);
            pos -= dir * 0.3;
          }
          gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
        }
      `,
      fragmentShader: `
        uniform float time;
        uniform float progress;
        uniform vec3 color;
        uniform vec3 color2;
        varying vec2 vUv;
        varying float vProgress;
        void main() {
          if (vUv.x > progress) discard;
          vec3 finalColor = mix(color, color2, vProgress);
          gl_FragColor = vec4(finalColor, 1.0);
        }
      `,
      transparent: true,
      depthWrite: false,
      depthTest: true,
      side: THREE.DoubleSide,
    });

    const curves = CURVE_POINTS.map((pts) => {
      const vecs = pts.map((p) => new THREE.Vector3(p[0], p[1], p[2]));
      return new THREE.CatmullRomCurve3(vecs, false, 'centripetal');
    });
    this.totalLength = curves.reduce((acc, c) => acc + c.getLength(), 0);

    const tubes = curves.map((c) => new THREE.TubeGeometry(c, 200, 0.0025, 16, false));
    const mergedGeo = mergeGeometries(tubes, false);
    if (mergedGeo) {
      this.mergedMesh = new THREE.Mesh(mergedGeo, curveMaterial.clone());
      this.group.add(this.mergedMesh);

      this.mergedClone = this.mergedMesh.clone();
      this.mergedClone.material = curveMaterial.clone();
      this.mergedClone.rotation.set(Math.PI * 0.5, 0, Math.PI * 1.5);
      this.group.add(this.mergedClone);
      this.mergedMesh.rotation.set(0, 0, Math.PI * 1.5);
    }

    this.setupScrollAnimations();
  }

  private setupScrollAnimations(): void {
    const duration = 30;
    const state = { anima: 0, opacityParticles: 0 };
    this.particles.material.uniforms.uOpacity.value = 0;

    const tlAnimatePath = gsap
      .timeline({ paused: true, defaults: { duration, ease: 'linear' } })
      .to(state, {
        anima: 1,
        onUpdate: () => {
          if (this.mergedMesh) this.mergedMesh.material.uniforms.progress.value = state.anima;
          if (this.mergedClone) this.mergedClone.material.uniforms.progress.value = state.anima;
        },
      })
      .to(
        [this.mergedMesh?.position, this.mergedClone?.position].filter(Boolean),
        { x: -this.totalLength * 0.9925 },
        0,
      )
      .to(this.group.rotation, { duration: 1.5, y: Math.PI }, 0)
      .to(this.group.rotation, { duration: duration * 0.17, y: -Math.PI * 2 }, 0)
      .fromTo(
        state,
        { opacityParticles: 0 },
        {
          duration: duration * 0.17,
          opacityParticles: 1,
          onUpdate: () => {
            this.particles.material.uniforms.uOpacity.value = state.opacityParticles;
          },
        },
        0,
      );

    const tlTravelSolutions = gsap
      .timeline({ paused: true, defaults: { duration: 1, ease: 'linear' } })
      .fromTo(this.groupParticles.position, { x: 4.5 }, { x: -4.5 });

    if (window.innerWidth >= 768) {
      tlTravelSolutions.to('.solution__travel', { xPercent: -100, x: '100vw' }, 0);
    }

    const trigger = document.querySelector('.scene-follow');
    const tlScrollGroup = gsap
      .timeline({ paused: true, defaults: { duration: 1, ease: 'linear' } })
      .to(this.group.position, { y: 3.82 });

    if (trigger) {
      ScrollTrigger.create({
        trigger,
        start: 'top 0%',
        end: 'bottom 100%',
        scrub: true,
        onUpdate: (self) => {
          tlTravelSolutions.progress(self.progress);
          tlAnimatePath.progress(self.progress);
          if (this.mergedClone) {
            this.mergedClone.visible = self.progress < 0.1672;
          }
        },
      });

      ScrollTrigger.create({
        trigger,
        start: 'bottom 100%',
        end: 'bottom 0%',
        scrub: true,
        onUpdate: (self) => {
          this.particles.material.uniforms.uOpacity.value = THREE.MathUtils.clamp(
            1 - self.progress * 2,
            0,
            1,
          );
          tlScrollGroup.progress(self.progress);
        },
      });

      ScrollTrigger.create({
        trigger,
        start: 'top 100%',
        toggleClass: 'is-follow-path',
        end: 'bottom 0%',
        onEnter: () => {
          this.group.visible = true;
          this.groupParticles.visible = true;
        },
        onLeave: () => {
          this.group.visible = false;
          this.groupParticles.visible = false;
        },
        onEnterBack: () => {
          this.group.visible = true;
          this.groupParticles.visible = true;
        },
        onLeaveBack: () => {
          this.group.visible = false;
          this.groupParticles.visible = false;
        },
      });
    }

    this.group.visible = false;
    this.groupParticles.visible = false;
  }

  onUpdate(elapsedMs: number): void {
    this.particles.update(elapsedMs);
  }
}
