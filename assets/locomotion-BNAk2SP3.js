import{b1 as rt,V as a,Q as I,l as G,b2 as W,K as at,b3 as J,b4 as zt,aa as kt,b5 as K,O as Ut,ap as Vt,b6 as E,b7 as Et,q as Y,T as m,b8 as O,k as H,X as It,ad as lt,a7 as Bt,ab as X,n as ct,b9 as Lt,W as ht,ba as ot,bb as F,bc as Ft,bd as At,be as z,bf as Z,bg as k,ae as R,G as jt,bh as Wt,bi as Ot,bj as ut,aR as Ht}from"./index-BGW-uc-Q.js";import{g as C,h as V,L}from"./world-initializer-CiMSnziY.js";import{w as Rt}from"./build-flags-Cg58Klf-.js";import{d as qt}from"./types-BstSlzYB.js";function Nt(r,t,e,i,n){const s=.5*i,o=t.y,l=r.y-e,c=Math.max(0,o*o-4*s*l),u=(-o+Math.sqrt(c))/(2*s),d=-t.y/i>0?r.y+t.y*t.y/(2*Math.abs(i)):r.y,h=r.x+t.x*u,P=r.z+t.z*u;return n.min.set(Math.min(r.x,h),e,Math.min(r.z,P)),n.max.set(Math.max(r.x,h),Math.max(r.y,d),Math.max(r.z,P)),n}function _t(r,t,e,i,n,s=0){const o=.5*i,l=t.y,c=r.y-e,u=Math.max(0,l*l-4*o*c),p=(-l+Math.sqrt(u))/(2*o),d=n.length;for(let h=s;h<d+s;h++){const M=h/(s+d-1)*p,f=r.x+t.x*M,g=r.y+t.y*M+.5*i*M*M,v=r.z+t.z*M;n[h-s].set(f,g,v)}}class Qt{constructor(){this.environments=new Map,this.staticEnvironments=[],this.kinematicEnvironments=[],this.maxDropDistance=2,this.tempRay=new rt,this.tempVector3_1=new a,this.tempVector3_2=new a,this.tempQuaternion_1=new I,this.tempQuaternion_2=new I,this.tempMatrix4_1=new G,this.tempMatrix4_2=new G,this.tempBox=new W}addEnvironment(t,e,i,n=C.STATIC,s=new G){if(this.environments.has(t)){console.warn(`Environment with handle ${t} already exists, skipping`);return}const o=new at;o.setAttribute("position",new J(e instanceof Array?new Float32Array(e):e,3)),o.setIndex(new J(i instanceof Array?new Uint32Array(i):i,1));const l=new zt(o),c=new W;c.copy(l.geometry.boundingBox),c.applyMatrix4(s);const u={handle:t,bvh:l,type:n,worldMatrix:s.clone(),worldBounds:c,metadata:n===C.KINEMATIC?{deltaPos:new a,deltaQuat:new I,velocity:new a,angularVelocity:new a,lastPosition:new a,lastQuaternion:new I,position:new a,quaternion:new I}:void 0};this.environments.set(t,u),this.updateEnvironmentArrays()}removeEnvironment(t){this.environments.delete(t)&&this.updateEnvironmentArrays()}getEnvironments(){return Array.from(this.environments.values())}getStaticEnvironments(){return this.staticEnvironments}getKinematicEnvironments(){return this.kinematicEnvironments}updateKinematicPlatform(t,e){const i=this.environments.get(t);!i||i.type!==C.KINEMATIC||!i.metadata||(e.decompose(this.tempVector3_1,this.tempQuaternion_1,this.tempVector3_2),i.metadata.deltaPos.subVectors(this.tempVector3_1,i.metadata.lastPosition),this.tempQuaternion_2.copy(i.metadata.lastQuaternion).invert(),i.metadata.deltaQuat.multiplyQuaternions(this.tempQuaternion_1,this.tempQuaternion_2),i.metadata.position.copy(this.tempVector3_1),i.metadata.quaternion.copy(this.tempQuaternion_1),i.worldMatrix.copy(e),i.metadata.lastPosition.copy(this.tempVector3_1),i.metadata.lastQuaternion.copy(this.tempQuaternion_1),i.worldBounds.copy(i.bvh.geometry.boundingBox),i.worldBounds.applyMatrix4(i.worldMatrix))}updateKinematicPlatforms(t){for(const e of this.kinematicEnvironments)!e.metadata||!e.metadata.position||!e.metadata.quaternion||(e.metadata.deltaPos.subVectors(e.metadata.position,e.metadata.lastPosition),this.tempQuaternion_1.copy(e.metadata.lastQuaternion).invert(),e.metadata.deltaQuat.multiplyQuaternions(e.metadata.quaternion,this.tempQuaternion_1),t>0&&e.metadata.velocity.copy(e.metadata.deltaPos).multiplyScalar(1/t),e.metadata.lastPosition.copy(e.metadata.position),e.metadata.lastQuaternion.copy(e.metadata.quaternion),e.metadata.deltaPos.lengthSq()>1e-6&&e.bvh.refit())}getEnvironment(t){return this.environments.get(t)}hasEnvironment(t){return this.environments.has(t)}raycastEnvironment(t,e,i=0,n=1/0){this.tempMatrix4_1.copy(t.worldMatrix).invert(),this.tempRay.copy(e),this.tempRay.applyMatrix4(this.tempMatrix4_1);const s=t.bvh.raycastFirst(this.tempRay,kt,i,n);return s&&s.face&&(s.point.applyMatrix4(t.worldMatrix),this.tempMatrix4_2.copy(t.worldMatrix).invert().transpose(),s.face.normal.transformDirection(this.tempMatrix4_2),s.face.normal.normalize(),s.distance=s.point.distanceTo(e.origin)),s}clear(){this.environments.clear(),this.staticEnvironments.length=0,this.kinematicEnvironments.length=0}updateEnvironmentArrays(){this.staticEnvironments.length=0,this.kinematicEnvironments.length=0;for(const t of this.environments.values())t.type===C.STATIC?this.staticEnvironments.push(t):this.kinematicEnvironments.push(t)}setMaxDropDistance(t){this.maxDropDistance=t}getMinY(t){return t-this.maxDropDistance}getEnvironmentsForTrajectory(t,e,i,n){return Nt(t,e,i,n,this.tempBox),Array.from(this.environments.values()).filter(s=>s.worldBounds.intersectsBox(this.tempBox))}}class Jt{constructor(){this.tempSegment=new K,this.tempPosition=new a,this.positionDelta=new a,this.aabbox=new W,this.rayVector=new a,this.localSegment=new K,this.localTriPoint=new a,this.localCapsulePoint=new a,this.tempMatrix4=new G}handleCapsuleCollision(t,e,i,n){this.tempSegment.copy(e.segment),this.tempSegment.start.add(i),this.tempSegment.end.add(i);for(const s of t)this.shapecastCapsule(this.tempSegment,e.radius,s);if(this.tempPosition.copy(this.tempSegment.start).sub(e.segment.start),this.positionDelta.copy(this.tempPosition).sub(i),this.positionDelta.length()>1e-5){this.rayVector.copy(this.positionDelta).normalize();const s=n.dot(this.rayVector);s<0&&n.addScaledVector(this.rayVector,-s)}return this.tempPosition}shapecastCapsule(t,e,i){this.tempMatrix4.copy(i.worldMatrix).invert(),this.localSegment.copy(t),this.localSegment.start.applyMatrix4(this.tempMatrix4),this.localSegment.end.applyMatrix4(this.tempMatrix4),this.aabbox.makeEmpty(),this.aabbox.expandByPoint(this.localSegment.start),this.aabbox.expandByPoint(this.localSegment.end),this.aabbox.min.addScalar(-e),this.aabbox.max.addScalar(e),i.bvh.shapecast({intersectsBounds:n=>n.intersectsBox(this.aabbox),intersectsTriangle:n=>{const s=n.closestPointToSegment(this.localSegment,this.localTriPoint,this.localCapsulePoint);if(s<e){const o=e-s;this.rayVector.copy(this.localCapsulePoint).sub(this.localTriPoint).normalize(),this.localSegment.start.addScaledVector(this.rayVector,o),this.localSegment.end.addScaledVector(this.rayVector,o),t.start.copy(this.localSegment.start).applyMatrix4(i.worldMatrix),t.end.copy(this.localSegment.end).applyMatrix4(i.worldMatrix)}}})}}class A{static calculateSpringForce(t,e){return e*t}static calculateDampingForce(t,e){return e*t}static clampForce(t,e){return Math.max(-e,Math.min(e,t))}static applyGravity(t,e,i,n,s){t.addScaledVector(e,i*n*s)}static applyFloatingForce(t,e,i,n,s,o,l){const c=i-n,p=A.clampForce(c,s)*l/o;t.addScaledVector(e,p)}static calculateTargetDistance(t,e){return t+e}static isGrounded(t,e){return t<e}static calculateGroundingThreshold(t,e,i=.15){return t+e+i}static isWalkableSlope(t,e,i){return t.angleTo(e)<i}static capVelocity(t,e){t.lengthSq()>e*e&&t.normalize().multiplyScalar(e)}}class Kt{constructor(t,e,i){this.gravityDir=t,this.upAxis=e,this.environmentManager=i,this.ray=new rt,this.tempPosition=new a,this.tempGroundInfo={isGrounded:!1,distance:1/0,contactPoint:new a,normal:new a(0,1,0),environment:void 0}}detectGround(t,e,i,n,s){this.tempGroundInfo.isGrounded=!1,this.tempGroundInfo.distance=1/0,this.tempGroundInfo.environment=void 0,this.tempPosition.copy(e),this.tempPosition.y+=i;const o=n+i+.1,l=Math.max(o,Math.abs(e.y)+5);this.ray.origin.copy(this.tempPosition),this.ray.direction.copy(this.gravityDir);let c=null,u=null;for(const p of t){const d=this.environmentManager.raycastEnvironment(p,this.ray,0,l);d&&d.face&&(!c||d.distance<c.distance)&&(c=d,u=p)}if(c&&c.face&&u&&(this.tempGroundInfo.contactPoint.copy(c.point),this.tempGroundInfo.normal.copy(c.face.normal),this.tempGroundInfo.distance=c.distance,this.tempGroundInfo.environment=u,A.isWalkableSlope(this.tempGroundInfo.normal,this.upAxis,s))){const p=A.calculateGroundingThreshold(n,i);this.tempGroundInfo.isGrounded=A.isGrounded(this.tempGroundInfo.distance,p)}return this.tempGroundInfo}applyPlatformVelocity(t,e){var i,n;((i=e.environment)===null||i===void 0?void 0:i.type)===C.KINEMATIC&&(!((n=e.environment.metadata)===null||n===void 0)&&n.velocity)&&t.add(e.environment.metadata.velocity)}}class Xt{constructor(t){this.config=t,this.targetVelocity=new a,this.velocityOnPlane=new a,this.deltaVelocity=new a,this.upAxis=new a(0,1,0)}handleMovementInput(t,e,i,n){if(t.lengthSq()>0){this.targetVelocity.copy(t),this.velocityOnPlane.copy(e).projectOnPlane(this.upAxis),this.deltaVelocity.subVectors(this.targetVelocity,this.velocityOnPlane);const s=i?1:this.config.airDragFactor,o=this.config.acceleration*s*n;this.deltaVelocity.clampLength(0,o),e.add(this.deltaVelocity)}else{this.velocityOnPlane.copy(e).projectOnPlane(this.upAxis);const s=i?1:.7,o=this.config.deceleration*s*n;this.deltaVelocity.copy(this.velocityOnPlane).clampLength(0,o),e.sub(this.deltaVelocity)}}updateConfig(t){Object.assign(this.config,t)}}class Yt{constructor(t){this.playerPosition=new a,this.playerVelocity=new a,this.movementVector=new a,this.ray=new rt,this.capsuleInfo={radius:.5,segment:new K(new a(0,1.5,0),new a(0,.5,0))},this.lastUpdateTime=0,this.rayPoints=new Array,this.rayVector=new a,this.upAxis=new a(0,1,0),this.gravityDir=new a(0,-1,0),this.groundDecel=8,this.positionUpdateTimeout=.5,this.gravity=9.81,this.rayGravity=-.4,this.updating=!1,this.isGrounded=!1,this.isGroundedOnStatic=!1,this.maxDropDistance=2,this.jumpHeight=1.5,this.jumpCooldown=.1,this.lastJumpTime=-1/0,this.isJumping=!1,this.acceleration=100,this.deceleration=100,this.airDragFactor=.3,this.maxWalkSpeed=3,this.mass=1,this.floatHeight=.01,this.floatSensorRadius=.12,this.floatSpringK=30,this.floatDampingC=8,this.maxSlope=1,this.playerPosition.copy(t);for(let e=0;e<10;e++)this.rayPoints.push(new a);this.environmentManager=new Qt,this.groundDetector=new Kt(this.gravityDir,this.upAxis,this.environmentManager),this.collisionHandler=new Jt,this.movementController=new Xt({acceleration:this.acceleration,deceleration:this.deceleration,airDragFactor:this.airDragFactor,maxWalkSpeed:this.maxWalkSpeed}),this.environmentManager.setMaxDropDistance(this.maxDropDistance)}slide(t){this.movementVector.copy(t),this.updating=!0,this.lastUpdateTime=performance.now()}teleport(t){this.playerPosition.copy(t),this.playerVelocity.set(0,0,0),this.isJumping=!1,this.isGrounded=!1,this.isGroundedOnStatic=!1,this.updating=!0,this.lastUpdateTime=performance.now()}raycast(t,e,i){this.ray.origin.copy(t),this.ray.direction.copy(e);let n;for(const s of this.environmentManager.getEnvironments()){const o=this.environmentManager.raycastEnvironment(s,this.ray,0,i);o&&(!n||o.distance<n.distance)&&(n=o)}return n}raycastRelevantEnvironments(t,e,i,n){this.ray.origin.copy(t),this.ray.direction.copy(e);let s;for(const o of n){const l=this.environmentManager.raycastEnvironment(o,this.ray,0,i);l&&(!s||l.distance<s.distance)&&(s=l)}return s}parabolicRaycast(t,e){let i;const n=this.environmentManager.getMinY(this.playerPosition.y),s=this.environmentManager.getEnvironmentsForTrajectory(t,e,n,this.rayGravity);_t(t,e,n,this.rayGravity,this.rayPoints);for(let o=0;o<this.rayPoints.length-1;o++){this.rayVector.copy(this.rayPoints[o+1]).sub(this.rayPoints[o]);const l=this.rayVector.length();if(i=this.raycastRelevantEnvironments(this.rayPoints[o],this.rayVector.normalize(),l,s),i)break}return i}update(t){this.environmentManager.updateKinematicPlatforms(t),this.updating&&(this.isGroundedOnStatic&&performance.now()-this.lastUpdateTime>this.positionUpdateTimeout*1e3?this.updating=!1:this.updatePlayerPosition(t))}updatePlayerPosition(t){if(this.handleMovementPhysics(t),this.applyGravity(t),this.handleGroundContact(t),this.handleCollisions(),this.playerPosition.y>100){this.playerPosition.set(0,2,0),this.playerVelocity.set(0,0,0);return}A.capVelocity(this.playerVelocity,20),this.playerPosition.addScaledVector(this.playerVelocity,t)}handleMovementPhysics(t){this.movementController.handleMovementInput(this.movementVector,this.playerVelocity,this.isGrounded,t)}applyGravity(t){if(!this.isGrounded){const e=this.playerPosition.y>10?3:1;A.applyGravity(this.playerVelocity,this.gravityDir,this.gravity,e,t)}}handleGroundContact(t){var e,i;const n=this.isGroundedOnStatic,s=this.groundDetector.detectGround(this.environmentManager.getEnvironments(),this.playerPosition,this.capsuleInfo.radius,this.floatHeight,this.maxSlope),o=this.isJumping&&this.playerVelocity.dot(this.upAxis)>0;if(this.isGrounded=!o&&s.isGrounded,this.isJumping&&!o&&(this.isJumping=!1),this.isGroundedOnStatic=this.isGrounded&&((e=s.environment)===null||e===void 0?void 0:e.type)===C.STATIC,this.isGroundedOnStatic&&!n&&(this.lastUpdateTime=performance.now()),this.isGrounded&&((i=s.environment)===null||i===void 0?void 0:i.type)===C.KINEMATIC&&this.groundDetector.applyPlatformVelocity(this.playerVelocity,s),s.distance<1/0&&this.isGrounded){const c=A.calculateTargetDistance(this.floatHeight,this.capsuleInfo.radius)-s.distance,u=A.calculateSpringForce(c,this.floatSpringK),p=this.playerVelocity.dot(this.upAxis),d=A.calculateDampingForce(p,this.floatDampingC);A.applyFloatingForce(this.playerVelocity,this.upAxis,u,d,50,this.mass,t)}}handleCollisions(){const t=this.collisionHandler.handleCapsuleCollision(this.environmentManager.getEnvironments(),this.capsuleInfo,this.playerPosition,this.playerVelocity);t.equals(this.playerPosition)||this.playerPosition.copy(t)}addEnvironment(t,e,i,n=C.STATIC,s=new G){this.environmentManager.addEnvironment(t,e,i,n,s),this.isGroundedOnStatic=!1,this.updating=!0,this.lastUpdateTime=performance.now()}removeEnvironment(t){this.environmentManager.removeEnvironment(t),this.isGroundedOnStatic=!1,this.updating=!0,this.lastUpdateTime=performance.now()}updateKinematicPlatform(t,e){this.environmentManager.updateKinematicPlatform(t,e)}setMaxDropDistance(t){this.maxDropDistance=t,this.environmentManager.setMaxDropDistance(t)}jump(){const t=performance.now(),e=t/1e3;if(!(this.isGrounded&&e-this.lastJumpTime>this.jumpCooldown))return;const i=Math.sqrt(2*this.gravity*this.jumpHeight);this.playerVelocity.y=i,this.isGrounded=!1,this.isGroundedOnStatic=!1,this.isJumping=!0,this.lastJumpTime=e,this.updating=!0,this.lastUpdateTime=t}getEnvironmentManager(){return this.environmentManager}}const pt=new a(1,1,1),mt=6;class Zt{constructor(t={}){this.hitTestNormal=new a,this.isGrounded=!1,this.position=new a,this.inlineAccumulator=0,this.initialized=!1,this.staticEnvs=new Map,this.kinematicEnvs=new Map,this.nextEnvironmentHandle=1,this.targetPosition=new a,this.tempVec1=new a,this.tempVec2=new a,this.tempQuat=new I,this.tempMatrix=new G,this.tempMatrix2=new G,this.requestArr=new Array(7),this.kinematicUpdateArr=new Array(18),this.config={initialPlayerPosition:new a(0,2,0),updateFrequency:60,rayGravity:-.4,maxDropDistance:5,jumpHeight:1.5,jumpCooldown:.1,useWorker:!0,...t},this.useWorker=this.config.useWorker,this.hitTestTarget=new Ut,this.hitTestTarget.visible=!1}async initialize(){this.initialized||(this.position.copy(this.config.initialPlayerPosition),this.targetPosition.copy(this.config.initialPlayerPosition),this.useWorker?(this.worker=new Worker((await Vt(async()=>{const{url:t}=await import("./worker-D8yl70Ie.js");return{url:t}},[],import.meta.url)).url),this.worker.postMessage({type:E.Init,payload:{initialPlayerPosition:this.config.initialPlayerPosition.toArray()}}),this.worker.onmessage=t=>{this.handleWorkerMessage(t)},this.updateConfig(this.config)):(this.engine=new Yt(this.config.initialPlayerPosition),this.applyConfigToEngine(this.config),this.isGrounded=this.engine.isGrounded),this.initialized=!0)}terminate(){this.useWorker&&this.worker?(this.worker.terminate(),this.worker=void 0):this.useWorker||(this.engine=void 0),this.initialized=!1,this.staticEnvs.clear(),this.kinematicEnvs.clear()}updateConfig(t){Object.assign(this.config,t),this.useWorker&&this.worker?this.worker.postMessage({type:E.Config,payload:{updateFrequency:this.config.updateFrequency,rayGravity:this.config.rayGravity,maxDropDistance:this.config.maxDropDistance,jumpHeight:this.config.jumpHeight,jumpCooldown:this.config.jumpCooldown}}):!this.useWorker&&this.engine&&this.applyConfigToEngine(this.config)}applyConfigToEngine(t){this.engine&&(t.rayGravity!==void 0&&(this.engine.rayGravity=t.rayGravity),t.maxDropDistance!==void 0&&this.engine.setMaxDropDistance(t.maxDropDistance),t.jumpHeight!==void 0&&(this.engine.jumpHeight=t.jumpHeight),t.jumpCooldown!==void 0&&(this.engine.jumpCooldown=t.jumpCooldown))}update(t){if(this.initialized){if(this.useWorker&&this.worker)this.position.lerp(this.targetPosition,Math.min(t*10,1));else if(!this.useWorker&&this.engine){const e=1/this.config.updateFrequency;this.inlineAccumulator+=t;let i=0;for(;this.inlineAccumulator>=e&&i<mt;)this.engine.update(e),this.inlineAccumulator-=e,i++;i===mt&&(this.inlineAccumulator=0),this.position.copy(this.engine.playerPosition),this.isGrounded=this.engine.isGrounded}}}addEnvironment(t,e=C.STATIC){if(!this.initialized||!t?.isObject3D)throw new Error("Locomotor not initialized or invalid Object3D");const i=this.nextEnvironmentHandle++,{positions:n,indices:s,worldMatrix:o}=this.processEnvironment(t);return e===C.KINEMATIC?this.kinematicEnvs.set(i,t):this.staticEnvs.set(i,t),this.useWorker&&this.worker?this.worker.postMessage({type:E.AddEnvironment,payload:{handle:i,positions:n,indices:s,type:e,worldMatrix:o.elements}}):!this.useWorker&&this.engine&&this.engine.addEnvironment(i,n,s,e,o),i}removeEnvironment(t){if(!this.initialized)return;const e=this.kinematicEnvs.has(t),i=this.staticEnvs.has(t);!e&&!i||(e?this.kinematicEnvs.delete(t):this.staticEnvs.delete(t),this.useWorker&&this.worker?this.worker.postMessage({type:E.RemoveEnvironment,payload:{handle:t}}):!this.useWorker&&this.engine&&this.engine.removeEnvironment(t))}updateKinematicEnvironments(t){if(!this.initialized)return;const e=t||Array.from(this.kinematicEnvs.keys());for(const i of e){const n=this.kinematicEnvs.get(i);if(n?.isObject3D)if(n.updateMatrixWorld(!0),this.tempMatrix.copy(n.matrixWorld),this.tempMatrix.decompose(this.tempVec1,this.tempQuat,this.tempVec2),this.tempMatrix.compose(this.tempVec1,this.tempQuat,pt),this.useWorker&&this.worker){this.kinematicUpdateArr[0]=E.UpdateKinematicEnvironment,this.kinematicUpdateArr[1]=i;for(let s=0;s<16;s++)this.kinematicUpdateArr[s+2]=this.tempMatrix.elements[s];this.worker.postMessage(this.kinematicUpdateArr)}else!this.useWorker&&this.engine&&this.engine.updateKinematicPlatform(i,this.tempMatrix)}}slide(t){this.initialized&&(this.useWorker&&this.worker?(this.requestArr[0]=E.Slide,t.toArray(this.requestArr,1),this.worker.postMessage(this.requestArr)):!this.useWorker&&this.engine&&this.engine.slide(t))}teleport(t){this.initialized&&(this.position.copy(t),this.targetPosition.copy(t),this.useWorker&&this.worker?(this.requestArr[0]=E.Teleport,t.toArray(this.requestArr,1),this.worker.postMessage(this.requestArr)):!this.useWorker&&this.engine&&this.engine.teleport(t))}requestHitTest(t,e){if(this.initialized){if(this.useWorker&&this.worker)this.requestArr[0]=E.ParabolicRaycast,t.toArray(this.requestArr,1),e.toArray(this.requestArr,4),this.worker.postMessage(this.requestArr);else if(!this.useWorker&&this.engine){const i=this.engine.parabolicRaycast(t,e),n=new Array(7).fill(NaN);n[0]=E.RaycastUpdate,i&&(i.point.toArray(n,1),i.face&&i.face.normal.toArray(n,4)),this.handleHitTestResult(n)}}}jump(){this.initialized&&(this.useWorker&&this.worker?this.worker.postMessage([E.Jump]):!this.useWorker&&this.engine&&this.engine.jump())}isInitialized(){return this.initialized}processEnvironment(t){var e;t.updateMatrixWorld(!0),this.tempMatrix.copy(t.matrixWorld),this.tempMatrix.decompose(this.tempVec1,this.tempQuat,this.tempVec2),this.tempMatrix.compose(this.tempVec1,this.tempQuat,pt);const i=[];if(t.traverse(s=>{var o,l,c,u,p;const d=s;if(!d.isMesh||((o=d.userData)===null||o===void 0?void 0:o.iwsdkRuntimeOnly)===!0)return;const h=(l=d.geometry)===null||l===void 0?void 0:l.getAttribute("position"),P=(c=d.geometry)===null||c===void 0?void 0:c.getIndex(),M=(p=(u=P?.count)!==null&&u!==void 0?u:h?.count)!==null&&p!==void 0?p:0;if(!h||h.count===0||M===0)return;if(h.itemSize!==3||M%3!==0)throw new Error(`Locomotor environment mesh "${d.name||d.uuid}" does not contain complete triangle position data.`);const f=new Float32Array(h.count*3);for(let v=0,S=0;v<h.count;v++,S+=3)f[S]=h.getX(v),f[S+1]=h.getY(v),f[S+2]=h.getZ(v);const g=new at;if(g.setAttribute("position",new J(f,3)),P)g.setIndex(P.clone());else{const v=h.count>65536?Uint32Array:Uint16Array,S=new v(h.count);for(let b=0;b<h.count;b++)S[b]=b;g.setIndex(new J(S,1))}g.applyMatrix4(s.matrixWorld),i.push(g)}),i.length===0)throw new Error("Locomotor environment has no usable triangle mesh geometry; add at least one Mesh with vertex positions to the environment Object3D hierarchy.");const n=Et(i);if(!n?.index||n.index.count===0||!(!((e=n.getAttribute("position"))===null||e===void 0)&&e.count))throw new Error("Locomotor could not merge the environment meshes into a collision mesh; ensure every environment Mesh contains valid triangle positions and indices.");return this.tempMatrix2.copy(this.tempMatrix).invert(),n.applyMatrix4(this.tempMatrix2),t.matrixWorld.copy(this.tempMatrix),{positions:n.attributes.position.array,indices:n.index.array,worldMatrix:this.tempMatrix.clone()}}handleWorkerMessage(t){if(t.data instanceof Array){const e=t.data[0];e===E.PositionUpdate?(this.targetPosition.fromArray(t.data,1),this.isGrounded=t.data[5]===1):e===E.RaycastUpdate&&this.handleHitTestResult(t.data)}}handleHitTestResult(t){!isNaN(t[1])&&!isNaN(t[2])&&!isNaN(t[3])?(this.tempVec1.fromArray(t,1),this.tempVec2.fromArray(t,4),this.hitTestTarget.position.copy(this.tempVec1),this.hitTestTarget.lookAt(this.tempVec1.add(this.tempVec2)),this.hitTestNormal.copy(this.tempVec2),this.hitTestTarget.visible=!0):this.hitTestTarget.visible=!1}}const ft=.8;class Dt{constructor(t){this.world=t}enableBrowserControls(t){if(!t)return;const e=typeof t=="object"?{keyboard:t.keyboard,gamepad:t.gamepad}:void 0;this.world.input.actions.enableDefaultBindings("browser-first-person",e)}getMoveAxis(t){const e=this.world.input.actions.getAxis2D(V.LocomotionMove);return t.set(e.x,e.y)}getMovementReferenceQuaternion(t){return this.world.session?this.world.player.head.getWorldQuaternion(t):this.world.camera.getWorldQuaternion(t),t}getJumpDown(){return this.world.input.actions.getButtonDown(V.LocomotionJump)}getTurnAxis(){return this.world.input.actions.getAxis1D(V.LocomotionTurn)}getTurnLeftDown(t){var e,i;return this.isHandMicroGestureMode(t)?(i=(e=this.world.input.xr.gamepads.right)===null||e===void 0?void 0:e.getButtonDownByIdx(5))!==null&&i!==void 0?i:!1:this.world.input.actions.getAxis1DEnteringNegative(V.LocomotionTurn,ft)}getTurnRightDown(t){var e,i;return this.isHandMicroGestureMode(t)?(i=(e=this.world.input.xr.gamepads.right)===null||e===void 0?void 0:e.getButtonDownByIdx(6))!==null&&i!==void 0?i:!1:this.world.input.actions.getAxis1DEnteringPositive(V.LocomotionTurn,ft)}shouldShowTurnSignals(t){return this.isHandMicroGestureMode(t)}getTeleportActive(t,e){var i,n;return t?!1:this.world.input.xr.isPrimary("hand","right")?e&&!((n=(i=this.world.input.xr.gamepads.right)===null||i===void 0?void 0:i.getButtonDownByIdx(9))!==null&&n!==void 0&&n):this.world.input.actions.getButtonPressed(V.LocomotionTeleportAim)}getTeleportCommit(t){var e,i;return this.world.input.xr.isPrimary("hand","right")?t&&((i=(e=this.world.input.xr.gamepads.right)===null||e===void 0?void 0:e.getButtonDownByIdx(9))!==null&&i!==void 0?i:!1):this.world.input.actions.getButtonUp(V.LocomotionTeleportAim)}getTeleportRay(t,e){return this.world.session?(this.world.player.raySpaces.right.getWorldPosition(t),this.world.player.raySpaces.right.getWorldDirection(e),!0):!1}isHandMicroGestureMode(t){return t&&this.world.input.xr.isPrimary("hand","right")}}function dt(r,t){if(t instanceof Dt)return t;throw new Error(`${r} must be registered through LocomotionSystem so locomotion subsystems share one input provider.`)}const{lerp:$t}=ct,te=`
	varying vec2 vUv;

	void main() {
		vUv = uv;
		vec4 modelPosition = modelMatrix * vec4(position, 1.0);
		vec4 viewPosition = viewMatrix * modelPosition;
		vec4 projectedPosition = projectionMatrix * viewPosition;

		gl_Position = projectedPosition;
	}
`,ee=`
	uniform vec3 uColor;
	uniform float uAlpha;
	varying vec2 vUv;

	void main() {
		gl_FragColor = vec4(uColor, uAlpha * vUv.y);
	}
`,ie=(r,t=0)=>{const e=new H(new It(r,r*.5,.3,16,1,!0),new lt({vertexShader:te,fragmentShader:ee,uniforms:{uColor:{value:new X(t)},uAlpha:{value:0}},depthTest:!1,side:Bt,transparent:!0}));return e.frustumCulled=!1,e.renderOrder=999,e.rotateX(Math.PI/2),e.position.z=-.15,e};class $ extends Y({},{locomotor:{type:m.Object,default:void 0},inputProvider:{type:m.Object,default:void 0},maxSpeed:{type:m.Float32,default:5},comfortAssist:{type:m.Float32,default:.5},enableJumping:{type:m.Boolean,default:!0}}){constructor(){super(...arguments),this.movementVector=new a,this.movementDirection=new I,this.input2D=new O,this.isMoving=!1,this.vignette=ie(.3),this.vignetteAlphaTarget=0}init(){this.locomotor=this.config.locomotor.value,this.inputProvider=dt("SlideSystem",this.config.inputProvider.value),this.camera.add(this.vignette)}destroy(){this.vignette.removeFromParent()}update(t){this.vignetteAlphaTarget=0,this.config.enableJumping.value&&this.inputProvider.getJumpDown()&&this.locomotor.jump(),this.inputProvider.getMoveAxis(this.input2D);{this.movementVector.set(this.input2D.x,0,this.input2D.y);const e=Math.min(this.input2D.length(),1);e>0?(this.inputProvider.getMovementReferenceQuaternion(this.movementDirection),this.movementVector.applyQuaternion(this.movementDirection),this.movementVector.y=0,this.movementVector.normalize().multiplyScalar(e*this.config.maxSpeed.value),this.locomotor.slide(this.movementVector),this.vignetteAlphaTarget=e*this.config.comfortAssist.value):this.isMoving&&(this.movementVector.set(0,0,0),this.locomotor.slide(this.movementVector)),this.isMoving=e>0,this.vignette.material.uniforms.uAlpha.value=$t(this.vignette.material.uniforms.uAlpha.value,this.vignetteAlphaTarget,t*10)}}}const gt=new W,q=new a;class Tt extends Lt{constructor(){super(),this.isLineSegmentsGeometry=!0,this.type="LineSegmentsGeometry";const t=[-1,2,0,1,2,0,-1,1,0,1,1,0,-1,0,0,1,0,0,-1,-1,0,1,-1,0],e=[-1,2,1,2,-1,1,1,1,-1,-1,1,-1,-1,-2,1,-2],i=[0,2,1,2,3,1,2,4,3,4,5,3,4,6,5,6,7,5];this.setIndex(i),this.setAttribute("position",new ht(t,3)),this.setAttribute("uv",new ht(e,2))}applyMatrix4(t){const e=this.attributes.instanceStart,i=this.attributes.instanceEnd;return e!==void 0&&(e.applyMatrix4(t),i.applyMatrix4(t),e.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}setPositions(t){let e;t instanceof Float32Array?e=t:Array.isArray(t)&&(e=new Float32Array(t));const i=new ot(e,6,1);return this.setAttribute("instanceStart",new F(i,3,0)),this.setAttribute("instanceEnd",new F(i,3,3)),this.instanceCount=this.attributes.instanceStart.count,this.computeBoundingBox(),this.computeBoundingSphere(),this}setColors(t){let e;t instanceof Float32Array?e=t:Array.isArray(t)&&(e=new Float32Array(t));const i=new ot(e,6,1);return this.setAttribute("instanceColorStart",new F(i,3,0)),this.setAttribute("instanceColorEnd",new F(i,3,3)),this}fromWireframeGeometry(t){return this.setPositions(t.attributes.position.array),this}fromEdgesGeometry(t){return this.setPositions(t.attributes.position.array),this}fromMesh(t){return this.fromWireframeGeometry(new Ft(t.geometry)),this}fromLineSegments(t){const e=t.geometry;return this.setPositions(e.attributes.position.array),this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new W);const t=this.attributes.instanceStart,e=this.attributes.instanceEnd;t!==void 0&&e!==void 0&&(this.boundingBox.setFromBufferAttribute(t),gt.setFromBufferAttribute(e),this.boundingBox.union(gt))}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new At),this.boundingBox===null&&this.computeBoundingBox();const t=this.attributes.instanceStart,e=this.attributes.instanceEnd;if(t!==void 0&&e!==void 0){const i=this.boundingSphere.center;this.boundingBox.getCenter(i);let n=0;for(let s=0,o=t.count;s<o;s++)q.fromBufferAttribute(t,s),n=Math.max(n,i.distanceToSquared(q)),q.fromBufferAttribute(e,s),n=Math.max(n,i.distanceToSquared(q));this.boundingSphere.radius=Math.sqrt(n),isNaN(this.boundingSphere.radius)&&console.error("THREE.LineSegmentsGeometry.computeBoundingSphere(): Computed radius is NaN. The instanced position data is likely to have NaN values.",this)}}toJSON(){}}k.line={worldUnits:{value:1},linewidth:{value:1},resolution:{value:new O},dashOffset:{value:0},dashScale:{value:1},dashSize:{value:1},gapSize:{value:1}};z.line={uniforms:Z.merge([k.common,k.fog,k.line]),vertexShader:`
		#include <common>
		#include <color_pars_vertex>
		#include <fog_pars_vertex>
		#include <logdepthbuf_pars_vertex>
		#include <clipping_planes_pars_vertex>

		uniform float linewidth;
		uniform vec2 resolution;

		attribute vec3 instanceStart;
		attribute vec3 instanceEnd;

		attribute vec3 instanceColorStart;
		attribute vec3 instanceColorEnd;

		#ifdef WORLD_UNITS

			varying vec4 worldPos;
			varying vec3 worldStart;
			varying vec3 worldEnd;

			#ifdef USE_DASH

				varying vec2 vUv;

			#endif

		#else

			varying vec2 vUv;

		#endif

		#ifdef USE_DASH

			uniform float dashScale;
			attribute float instanceDistanceStart;
			attribute float instanceDistanceEnd;
			varying float vLineDistance;

		#endif

		float trimSegmentAlpha( const in vec4 start, const in vec4 end ) {

			// compute the interpolation factor needed to trim the segment so it terminates
			// between the camera plane and the near plane

			// conservative estimate of the near plane
			float a = projectionMatrix[ 2 ][ 2 ]; // 3nd entry in 3th column
			float b = projectionMatrix[ 3 ][ 2 ]; // 3nd entry in 4th column

			// we need different nearEstimate formula for reversed and default depth buffer
			// a is positive with a reversed depth buffer so it can be used for controlling the code flow
			float nearEstimate = ( a > 0.0 ) ? ( - b / ( a + 1.0 ) ) : ( - 0.5 * b / a );

			return ( nearEstimate - start.z ) / ( end.z - start.z );

		}

		void main() {

			#ifdef USE_COLOR

				vColor.xyz = ( position.y < 0.5 ) ? instanceColorStart : instanceColorEnd;

			#endif

			float aspect = resolution.x / resolution.y;

			// camera space
			vec4 start = modelViewMatrix * vec4( instanceStart, 1.0 );
			vec4 end = modelViewMatrix * vec4( instanceEnd, 1.0 );

			#ifdef USE_DASH

				float lineDistanceStart = dashScale * instanceDistanceStart;
				float lineDistanceEnd = dashScale * instanceDistanceEnd;

			#endif

			#ifdef WORLD_UNITS

				worldStart = start.xyz;
				worldEnd = end.xyz;

			#else

				vUv = uv;

			#endif

			// special case for perspective projection, and segments that terminate either in, or behind, the camera plane
			// clearly the gpu firmware has a way of addressing this issue when projecting into ndc space
			// but we need to perform ndc-space calculations in the shader, so we must address this issue directly
			// perhaps there is a more elegant solution -- WestLangley

			bool perspective = ( projectionMatrix[ 2 ][ 3 ] == - 1.0 ); // 4th entry in the 3rd column

			if ( perspective ) {

				if ( start.z < 0.0 && end.z >= 0.0 ) {

					float alpha = trimSegmentAlpha( start, end );
					end.xyz = mix( start.xyz, end.xyz, alpha );

					#ifdef USE_DASH

						lineDistanceEnd = mix( lineDistanceStart, lineDistanceEnd, alpha );

					#endif

				} else if ( end.z < 0.0 && start.z >= 0.0 ) {

					float alpha = trimSegmentAlpha( end, start );
					start.xyz = mix( end.xyz, start.xyz, alpha );

					#ifdef USE_DASH

						lineDistanceStart = mix( lineDistanceEnd, lineDistanceStart, alpha );

					#endif

				}

			}

			#ifdef USE_DASH

				vLineDistance = ( position.y < 0.5 ) ? lineDistanceStart : lineDistanceEnd;
				vUv = uv;

			#endif

			// clip space
			vec4 clipStart = projectionMatrix * start;
			vec4 clipEnd = projectionMatrix * end;

			// ndc space
			vec3 ndcStart = clipStart.xyz / clipStart.w;
			vec3 ndcEnd = clipEnd.xyz / clipEnd.w;

			// direction
			vec2 dir = ndcEnd.xy - ndcStart.xy;

			// account for clip-space aspect ratio
			dir.x *= aspect;
			dir = normalize( dir );

			#ifdef WORLD_UNITS

				vec3 worldDir = normalize( end.xyz - start.xyz );
				vec3 tmpFwd = normalize( mix( start.xyz, end.xyz, 0.5 ) );
				vec3 worldUp = normalize( cross( worldDir, tmpFwd ) );
				vec3 worldFwd = cross( worldDir, worldUp );
				worldPos = position.y < 0.5 ? start: end;

				// height offset
				float hw = linewidth * 0.5;
				worldPos.xyz += position.x < 0.0 ? hw * worldUp : - hw * worldUp;

				// don't extend the line if we're rendering dashes because we
				// won't be rendering the endcaps
				#ifndef USE_DASH

					// cap extension
					worldPos.xyz += position.y < 0.5 ? - hw * worldDir : hw * worldDir;

					// add width to the box
					worldPos.xyz += worldFwd * hw;

					// endcaps
					if ( position.y > 1.0 || position.y < 0.0 ) {

						worldPos.xyz -= worldFwd * 2.0 * hw;

					}

				#endif

				// project the worldpos
				vec4 clip = projectionMatrix * worldPos;

				// shift the depth of the projected points so the line
				// segments overlap neatly
				vec3 clipPose = ( position.y < 0.5 ) ? ndcStart : ndcEnd;
				clip.z = clipPose.z * clip.w;

			#else

				vec2 offset = vec2( dir.y, - dir.x );
				// undo aspect ratio adjustment
				dir.x /= aspect;
				offset.x /= aspect;

				// sign flip
				if ( position.x < 0.0 ) offset *= - 1.0;

				// endcaps
				if ( position.y < 0.0 ) {

					offset += - dir;

				} else if ( position.y > 1.0 ) {

					offset += dir;

				}

				// adjust for linewidth
				offset *= linewidth;

				// adjust for clip-space to screen-space conversion // maybe resolution should be based on viewport ...
				offset /= resolution.y;

				// select end
				vec4 clip = ( position.y < 0.5 ) ? clipStart : clipEnd;

				// back to clip space
				offset *= clip.w;

				clip.xy += offset;

			#endif

			gl_Position = clip;

			vec4 mvPosition = ( position.y < 0.5 ) ? start : end; // this is an approximation

			#include <logdepthbuf_vertex>
			#include <clipping_planes_vertex>
			#include <fog_vertex>

		}
		`,fragmentShader:`
		uniform vec3 diffuse;
		uniform float opacity;
		uniform float linewidth;

		#ifdef USE_DASH

			uniform float dashOffset;
			uniform float dashSize;
			uniform float gapSize;

		#endif

		varying float vLineDistance;

		#ifdef WORLD_UNITS

			varying vec4 worldPos;
			varying vec3 worldStart;
			varying vec3 worldEnd;

			#ifdef USE_DASH

				varying vec2 vUv;

			#endif

		#else

			varying vec2 vUv;

		#endif

		#include <common>
		#include <color_pars_fragment>
		#include <fog_pars_fragment>
		#include <logdepthbuf_pars_fragment>
		#include <clipping_planes_pars_fragment>

		vec2 closestLineToLine(vec3 p1, vec3 p2, vec3 p3, vec3 p4) {

			float mua;
			float mub;

			vec3 p13 = p1 - p3;
			vec3 p43 = p4 - p3;

			vec3 p21 = p2 - p1;

			float d1343 = dot( p13, p43 );
			float d4321 = dot( p43, p21 );
			float d1321 = dot( p13, p21 );
			float d4343 = dot( p43, p43 );
			float d2121 = dot( p21, p21 );

			float denom = d2121 * d4343 - d4321 * d4321;

			float numer = d1343 * d4321 - d1321 * d4343;

			mua = numer / denom;
			mua = clamp( mua, 0.0, 1.0 );
			mub = ( d1343 + d4321 * ( mua ) ) / d4343;
			mub = clamp( mub, 0.0, 1.0 );

			return vec2( mua, mub );

		}

		void main() {

			float alpha = opacity;
			vec4 diffuseColor = vec4( diffuse, alpha );

			#include <clipping_planes_fragment>

			#ifdef USE_DASH

				if ( vUv.y < - 1.0 || vUv.y > 1.0 ) discard; // discard endcaps

				if ( mod( vLineDistance + dashOffset, dashSize + gapSize ) > dashSize ) discard; // todo - FIX

			#endif

			#ifdef WORLD_UNITS

				// Find the closest points on the view ray and the line segment
				vec3 rayEnd = normalize( worldPos.xyz ) * 1e5;
				vec3 lineDir = worldEnd - worldStart;
				vec2 params = closestLineToLine( worldStart, worldEnd, vec3( 0.0, 0.0, 0.0 ), rayEnd );

				vec3 p1 = worldStart + lineDir * params.x;
				vec3 p2 = rayEnd * params.y;
				vec3 delta = p1 - p2;
				float len = length( delta );
				float norm = len / linewidth;

				#ifndef USE_DASH

					#ifdef USE_ALPHA_TO_COVERAGE

						float dnorm = fwidth( norm );
						alpha = 1.0 - smoothstep( 0.5 - dnorm, 0.5 + dnorm, norm );

					#else

						if ( norm > 0.5 ) {

							discard;

						}

					#endif

				#endif

			#else

				#ifdef USE_ALPHA_TO_COVERAGE

					// artifacts appear on some hardware if a derivative is taken within a conditional
					float a = vUv.x;
					float b = ( vUv.y > 0.0 ) ? vUv.y - 1.0 : vUv.y + 1.0;
					float len2 = a * a + b * b;
					float dlen = fwidth( len2 );

					if ( abs( vUv.y ) > 1.0 ) {

						alpha = 1.0 - smoothstep( 1.0 - dlen, 1.0 + dlen, len2 );

					}

				#else

					if ( abs( vUv.y ) > 1.0 ) {

						float a = vUv.x;
						float b = ( vUv.y > 0.0 ) ? vUv.y - 1.0 : vUv.y + 1.0;
						float len2 = a * a + b * b;

						if ( len2 > 1.0 ) discard;

					}

				#endif

			#endif

			#include <logdepthbuf_fragment>
			#include <color_fragment>

			gl_FragColor = vec4( diffuseColor.rgb, alpha );

			#include <tonemapping_fragment>
			#include <colorspace_fragment>
			#include <fog_fragment>
			#include <premultiplied_alpha_fragment>

		}
		`};let Ct=class extends lt{constructor(t){super({type:"LineMaterial",uniforms:Z.clone(z.line.uniforms),vertexShader:z.line.vertexShader,fragmentShader:z.line.fragmentShader,clipping:!0}),this.isLineMaterial=!0,this.setValues(t)}get color(){return this.uniforms.diffuse.value}set color(t){this.uniforms.diffuse.value=t}get worldUnits(){return"WORLD_UNITS"in this.defines}set worldUnits(t){t===!0!==this.worldUnits&&(this.needsUpdate=!0),t===!0?this.defines.WORLD_UNITS="":delete this.defines.WORLD_UNITS}get linewidth(){return this.uniforms.linewidth.value}set linewidth(t){this.uniforms.linewidth&&(this.uniforms.linewidth.value=t)}get dashed(){return"USE_DASH"in this.defines}set dashed(t){t===!0!==this.dashed&&(this.needsUpdate=!0),t===!0?this.defines.USE_DASH="":delete this.defines.USE_DASH}get dashScale(){return this.uniforms.dashScale.value}set dashScale(t){this.uniforms.dashScale.value=t}get dashSize(){return this.uniforms.dashSize.value}set dashSize(t){this.uniforms.dashSize.value=t}get dashOffset(){return this.uniforms.dashOffset.value}set dashOffset(t){this.uniforms.dashOffset.value=t}get gapSize(){return this.uniforms.gapSize.value}set gapSize(t){this.uniforms.gapSize.value=t}get opacity(){return this.uniforms.opacity.value}set opacity(t){this.uniforms&&(this.uniforms.opacity.value=t)}get resolution(){return this.uniforms.resolution.value}set resolution(t){this.uniforms.resolution.value.copy(t)}get alphaToCoverage(){return"USE_ALPHA_TO_COVERAGE"in this.defines}set alphaToCoverage(t){this.defines&&(t===!0!==this.alphaToCoverage&&(this.needsUpdate=!0),t===!0?this.defines.USE_ALPHA_TO_COVERAGE="":delete this.defines.USE_ALPHA_TO_COVERAGE)}};const tt=new R,vt=new a,yt=new a,y=new R,w=new R,_=new R,et=new a,it=new G,x=new K,wt=new a,N=new W,Q=new At,D=new R;let T,B;function xt(r,t,e){return D.set(0,0,-t,1).applyMatrix4(r.projectionMatrix),D.multiplyScalar(1/D.w),D.x=B/e.width,D.y=B/e.height,D.applyMatrix4(r.projectionMatrixInverse),D.multiplyScalar(1/D.w),Math.abs(Math.max(D.x,D.y))}function ne(r,t){const e=r.matrixWorld,i=r.geometry,n=i.attributes.instanceStart,s=i.attributes.instanceEnd,o=Math.min(i.instanceCount,n.count);for(let l=0,c=o;l<c;l++){x.start.fromBufferAttribute(n,l),x.end.fromBufferAttribute(s,l),x.applyMatrix4(e);const u=new a,p=new a;T.distanceSqToSegment(x.start,x.end,p,u),p.distanceTo(u)<B*.5&&t.push({point:p,pointOnLine:u,distance:T.origin.distanceTo(p),object:r,face:null,faceIndex:l,uv:null,uv1:null})}}function se(r,t,e){const i=t.projectionMatrix,s=r.material.resolution,o=r.matrixWorld,l=r.geometry,c=l.attributes.instanceStart,u=l.attributes.instanceEnd,p=Math.min(l.instanceCount,c.count),d=-t.near;T.at(1,_),_.w=1,_.applyMatrix4(t.matrixWorldInverse),_.applyMatrix4(i),_.multiplyScalar(1/_.w),_.x*=s.x/2,_.y*=s.y/2,_.z=0,et.copy(_),it.multiplyMatrices(t.matrixWorldInverse,o);for(let h=0,P=p;h<P;h++){if(y.fromBufferAttribute(c,h),w.fromBufferAttribute(u,h),y.w=1,w.w=1,y.applyMatrix4(it),w.applyMatrix4(it),y.z>d&&w.z>d)continue;if(y.z>d){const b=y.z-w.z,U=(y.z-d)/b;y.lerp(w,U)}else if(w.z>d){const b=w.z-y.z,U=(w.z-d)/b;w.lerp(y,U)}y.applyMatrix4(i),w.applyMatrix4(i),y.multiplyScalar(1/y.w),w.multiplyScalar(1/w.w),y.x*=s.x/2,y.y*=s.y/2,w.x*=s.x/2,w.y*=s.y/2,x.start.copy(y),x.start.z=0,x.end.copy(w),x.end.z=0;const f=x.closestPointToPointParameter(et,!0);x.at(f,wt);const g=ct.lerp(y.z,w.z,f),v=g>=-1&&g<=1,S=et.distanceTo(wt)<B*.5;if(v&&S){x.start.fromBufferAttribute(c,h),x.end.fromBufferAttribute(u,h),x.start.applyMatrix4(o),x.end.applyMatrix4(o);const b=new a,U=new a;T.distanceSqToSegment(x.start,x.end,U,b),e.push({point:U,pointOnLine:b,distance:T.origin.distanceTo(U),object:r,face:null,faceIndex:h,uv:null,uv1:null})}}}class oe extends H{constructor(t=new Tt,e=new Ct({color:Math.random()*16777215})){super(t,e),this.isLineSegments2=!0,this.type="LineSegments2"}computeLineDistances(){const t=this.geometry,e=t.attributes.instanceStart,i=t.attributes.instanceEnd,n=new Float32Array(2*e.count);for(let o=0,l=0,c=e.count;o<c;o++,l+=2)vt.fromBufferAttribute(e,o),yt.fromBufferAttribute(i,o),n[l]=l===0?0:n[l-1],n[l+1]=n[l]+vt.distanceTo(yt);const s=new ot(n,2,1);return t.setAttribute("instanceDistanceStart",new F(s,1,0)),t.setAttribute("instanceDistanceEnd",new F(s,1,1)),this}raycast(t,e){const i=this.material.worldUnits,n=t.camera;if(n===null&&!i&&console.error('LineSegments2: "Raycaster.camera" needs to be set in order to raycast against LineSegments2 while worldUnits is set to false.'),i===!1&&(this.material.resolution.x===0||this.material.resolution.y===0))return;const s=t.params.Line2!==void 0&&t.params.Line2.threshold||0;T=t.ray;const o=this.matrixWorld,l=this.geometry,c=this.material;B=c.linewidth+s,l.boundingSphere===null&&l.computeBoundingSphere(),Q.copy(l.boundingSphere).applyMatrix4(o);let u;if(i)u=B*.5;else{const d=Math.max(n.near,Q.distanceToPoint(T.origin));u=xt(n,d,c.resolution)}if(Q.radius+=u,T.intersectsSphere(Q)===!1)return;l.boundingBox===null&&l.computeBoundingBox(),N.copy(l.boundingBox).applyMatrix4(o);let p;if(i)p=B*.5;else{const d=Math.max(n.near,N.distanceToPoint(T.origin));p=xt(n,d,c.resolution)}N.expandByScalar(p),T.intersectsBox(N)!==!1&&(i?ne(this,e):se(this,n,e))}onBeforeRender(t){const e=this.material.uniforms;e&&e.resolution&&(t.getViewport(tt),this.material.uniforms.resolution.value.set(tt.z,tt.w))}}class Gt extends Tt{constructor(){super(),this.isLineGeometry=!0,this.type="LineGeometry"}setPositions(t){const e=t.length-3,i=new Float32Array(2*e);for(let n=0;n<e;n+=3)i[2*n]=t[n],i[2*n+1]=t[n+1],i[2*n+2]=t[n+2],i[2*n+3]=t[n+3],i[2*n+4]=t[n+4],i[2*n+5]=t[n+5];return super.setPositions(i),this}setColors(t){const e=t.length-3,i=new Float32Array(2*e);for(let n=0;n<e;n+=3)i[2*n]=t[n],i[2*n+1]=t[n+1],i[2*n+2]=t[n+2],i[2*n+3]=t[n+3],i[2*n+4]=t[n+4],i[2*n+5]=t[n+5];return super.setColors(i),this}setFromPoints(t){const e=t.length-1,i=new Float32Array(6*e);for(let n=0;n<e;n++)i[6*n]=t[n].x,i[6*n+1]=t[n].y,i[6*n+2]=t[n].z||0,i[6*n+3]=t[n+1].x,i[6*n+4]=t[n+1].y,i[6*n+5]=t[n+1].z||0;return super.setPositions(i),this}fromLine(t){const e=t.geometry;return this.setPositions(e.attributes.position.array),this}}class re extends oe{constructor(t=new Gt,e=new Ct({color:Math.random()*16777215})){super(t,e),this.isLine2=!0,this.type="Line2"}}k.linee={linewidth:{value:1},color:{value:new X(16777215)},startPoint:{value:new a},endPoint:{value:new a}};z.linee={uniforms:Z.merge([k.common,k.fog,k.linee]),vertexShader:`
		#include <common>
		#include <color_pars_vertex>
		#include <fog_pars_vertex>
		#include <logdepthbuf_pars_vertex>
		#include <clipping_planes_pars_vertex>

		uniform float linewidth;
		uniform vec3 startPoint;
		uniform vec3 endPoint;
		varying float vDistanceAlpha;

		attribute vec3 instanceStart;
		attribute vec3 instanceEnd;

		attribute vec3 instanceColorStart;
		attribute vec3 instanceColorEnd;

		varying vec4 worldPos;
		varying vec3 worldStart;
		varying vec3 worldEnd;

		void trimSegment( const in vec4 start, inout vec4 end ) {

			// trim end segment so it terminates between the camera plane and the near plane

			// conservative estimate of the near plane
			float a = projectionMatrix[ 2 ][ 2 ]; // 3nd entry in 3th column
			float b = projectionMatrix[ 3 ][ 2 ]; // 3nd entry in 4th column
			float nearEstimate = - 0.5 * b / a;

			float alpha = ( nearEstimate - start.z ) / ( end.z - start.z );

			end.xyz = mix( start.xyz, end.xyz, alpha );

		}

		void main() {

			#ifdef USE_COLOR

				vColor.xyz = ( position.y < 0.5 ) ? instanceColorStart : instanceColorEnd;

			#endif

			// camera space
			vec4 start = modelViewMatrix * vec4( instanceStart, 1.0 );
			vec4 end = modelViewMatrix * vec4( instanceEnd, 1.0 );


			worldStart = start.xyz;
			worldEnd = end.xyz;

			vec3 currentPosition = (position.y < 0.5) ? instanceStart : instanceEnd;
    	float distanceToStart = length(currentPosition - startPoint);
			float startAlpha = smoothstep(0.0, 0.8, distanceToStart);
    	float distanceToEnd = length(currentPosition - endPoint);
			float endAlpha = smoothstep(0.5, 2.0, distanceToEnd);
    	// Compute vDistanceAlpha using smoothstep
    	vDistanceAlpha = min(startAlpha, endAlpha);
			

			// special case for perspective projection, and segments that terminate either in, or behind, the camera plane
			// clearly the gpu firmware has a way of addressing this issue when projecting into ndc space
			// but we need to perform ndc-space calculations in the shader, so we must address this issue directly
			// perhaps there is a more elegant solution -- WestLangley

			bool perspective = ( projectionMatrix[ 2 ][ 3 ] == - 1.0 ); // 4th entry in the 3rd column

			if ( perspective ) {

				if ( start.z < 0.0 && end.z >= 0.0 ) {

					trimSegment( start, end );

				} else if ( end.z < 0.0 && start.z >= 0.0 ) {

					trimSegment( end, start );

				}

			}

			// clip space
			vec4 clipStart = projectionMatrix * start;
			vec4 clipEnd = projectionMatrix * end;

			// ndc space
			vec3 ndcStart = clipStart.xyz / clipStart.w;
			vec3 ndcEnd = clipEnd.xyz / clipEnd.w;

			// direction
			vec2 dir = ndcEnd.xy - ndcStart.xy;
			dir = normalize( dir );

			vec3 worldDir = normalize( end.xyz - start.xyz );
			vec3 tmpFwd = normalize( mix( start.xyz, end.xyz, 0.5 ) );
			vec3 worldUp = normalize( cross( worldDir, tmpFwd ) );
			vec3 worldFwd = cross( worldDir, worldUp );
			worldPos = position.y < 0.5 ? start: end;

			// height offset
			float hw = linewidth * 0.5;
			worldPos.xyz += position.x < 0.0 ? hw * worldUp : - hw * worldUp;

			// don't extend the line if we're rendering dashes because we
			// won't be rendering the endcaps

			// cap extension
			worldPos.xyz += position.y < 0.5 ? - hw * worldDir : hw * worldDir;

			// add width to the box
			worldPos.xyz += worldFwd * hw;

			// endcaps
			if ( position.y > 1.0 || position.y < 0.0 ) {

				worldPos.xyz -= worldFwd * 2.0 * hw;

			}


			// project the worldpos
			vec4 clip = projectionMatrix * worldPos;

			// shift the depth of the projected points so the line
			// segments overlap neatly
			vec3 clipPose = ( position.y < 0.5 ) ? ndcStart : ndcEnd;
			clip.z = clipPose.z * clip.w;

			gl_Position = clip;

			vec4 mvPosition = ( position.y < 0.5 ) ? start : end; // this is an approximation

			#include <logdepthbuf_vertex>
			#include <clipping_planes_vertex>
			#include <fog_vertex>

		}
		`,fragmentShader:`
		uniform float linewidth;

		varying vec4 worldPos;
		varying vec3 worldStart;
		varying vec3 worldEnd;
		varying float vDistanceAlpha;

		#include <common>
		#include <color_pars_fragment>
		#include <fog_pars_fragment>
		#include <logdepthbuf_pars_fragment>
		#include <clipping_planes_pars_fragment>

		vec2 closestLineToLine(vec3 p1, vec3 p2, vec3 p3, vec3 p4) {

			float mua;
			float mub;

			vec3 p13 = p1 - p3;
			vec3 p43 = p4 - p3;

			vec3 p21 = p2 - p1;

			float d1343 = dot( p13, p43 );
			float d4321 = dot( p43, p21 );
			float d1321 = dot( p13, p21 );
			float d4343 = dot( p43, p43 );
			float d2121 = dot( p21, p21 );

			float denom = d2121 * d4343 - d4321 * d4321;

			float numer = d1343 * d4321 - d1321 * d4343;

			mua = numer / denom;
			mua = clamp( mua, 0.0, 1.0 );
			mub = ( d1343 + d4321 * ( mua ) ) / d4343;
			mub = clamp( mub, 0.0, 1.0 );

			return vec2( mua, mub );

		}

		void main() {

			#include <clipping_planes_fragment>

			// Find the closest points on the view ray and the line segment
			vec3 rayEnd = normalize( worldPos.xyz ) * 1e5;
			vec3 lineDir = worldEnd - worldStart;
			vec2 params = closestLineToLine( worldStart, worldEnd, vec3( 0.0, 0.0, 0.0 ), rayEnd );

			vec3 p1 = worldStart + lineDir * params.x;
			vec3 p2 = rayEnd * params.y;
			vec3 delta = p1 - p2;
			float len = length( delta );
			float norm = len / linewidth;

			if ( norm > 0.5 ) {
				discard;
			}

			#include <logdepthbuf_fragment>

			gl_FragColor = vec4( 1.0, 1.0, 1.0, vDistanceAlpha );

			#include <tonemapping_fragment>
			#include <colorspace_fragment>
			#include <fog_fragment>
			#include <premultiplied_alpha_fragment>

		}
		`};class ae extends lt{constructor(t){super({type:"LineMaterial",uniforms:Z.clone(z.linee.uniforms),vertexShader:z.linee.vertexShader,fragmentShader:z.linee.fragmentShader,clipping:!0}),this.isLineMaterial=!0,this._worldUnits=!0,this.setValues(t)}get color(){return this.uniforms.diffuse.value}set color(t){this.uniforms.diffuse.value=t}get linewidth(){return this.uniforms.linewidth.value}set linewidth(t){this.uniforms.linewidth&&(this.uniforms.linewidth.value=t)}get dashed(){return"USE_DASH"in this.defines}set dashed(t){t===!0!==this.dashed&&(this.needsUpdate=!0),t===!0?this.defines.USE_DASH="":delete this.defines.USE_DASH}get opacity(){return this.uniforms.opacity.value}set opacity(t){this.uniforms&&(this.uniforms.opacity.value=t)}get worldUnits(){return this._worldUnits}set worldUnits(t){this._worldUnits=!!t}}const St={valid:new X(16777215),invalid:new X(15549239)},bt={valid:new a(1,1,1),invalid:new a(.5,.5,.5)};class nt extends Y({},{rayGravity:{type:m.Float32,default:-.4},locomotor:{type:m.Object,default:void 0},inputProvider:{type:m.Object,default:void 0},microGestureControlsEnabled:{type:m.Boolean,default:!1}}){constructor(){super(...arguments),this.rayOrigin=new a,this.rayDirection=new a,this.targetValid=!1,this.teleportWasActive=!1}init(){this.locomotor=this.config.locomotor.value,this.inputProvider=dt("TeleportSystem",this.config.inputProvider.value),this.markerMat=new jt,this.teleportMarker=new H(new Wt(.12,.15).translate(0,0,.02),this.markerMat),this.scene.add(this.teleportMarker),this.markers=[];for(let i=0;i<20;i++)this.markers.push(new a(0,i,0));const t=new Gt().setFromPoints(this.markers),e=new ae({color:16777215,linewidth:.01,worldUnits:!0,vertexColors:!0,alphaToCoverage:!1,transparent:!0});this.line=new re(t,e),this.line.frustumCulled=!1,this.scene.add(this.line),this.line.visible=!1,this.teleportMarker.visible=!1}destroy(){this.teleportMarker.removeFromParent(),this.line.removeFromParent()}update(){const t=this.locomotor.hitTestTarget,e=this.locomotor.hitTestNormal;this.targetValid=t.visible&&e.y>.7;const i=this.input.xr.multiPointers.right.getRayBusy();let n=this.inputProvider.getTeleportActive(i,this.config.microGestureControlsEnabled.value);if(n&&(this.inputProvider.getTeleportRay(this.rayOrigin,this.rayDirection)||(n=!1)),n){this.teleportWasActive||(this.line.visible=!0,this.teleportMarker.visible=!0);const s=Math.max(this.player.position.y,this.teleportMarker.position.y);_t(this.rayOrigin,this.rayDirection,s,this.config.rayGravity.value,this.markers,1),this.line.geometry.setFromPoints(this.markers),this.line.material.uniforms.startPoint.value.copy(this.markers[0]),this.line.material.uniforms.endPoint.value.copy(this.markers[this.markers.length-1]),this.locomotor.requestHitTest(this.rayOrigin,this.rayDirection),this.teleportMarker.position.lerp(t.position,.2),this.teleportMarker.quaternion.slerp(t.quaternion,.2),this.markerMat.color.lerp(this.targetValid?St.valid:St.invalid,.2),this.teleportMarker.scale.lerp(this.targetValid?bt.valid:bt.invalid,.2)}else this.teleportWasActive&&(this.targetValid&&this.inputProvider.getTeleportCommit(this.config.microGestureControlsEnabled.value)&&this.locomotor.teleport(this.teleportMarker.position),this.line.visible=!1,this.teleportMarker.visible=!1);this.teleportWasActive=n}}class Pt extends at{constructor(t=1,e=1,i=2,n=4,s=1,o=32,l=1,c=!1,u=0,p=Math.PI*2){super();const d=i/2,h=[],P=Math.atan2(e-t,i);for(let f=0;f<=n;f++){const g=f/n,v=-Math.PI/2+g*(Math.PI/2+P),S=e-s+s*Math.cos(v),b=-d+s+s*Math.sin(v);h.push(new O(S,b))}for(let f=1;f<l;f++){const g=f/l,v=-d+s+g*(d-s-(-d+s)),S=ct.lerp(e,t,g);h.push(new O(S,v))}for(let f=0;f<=n;f++){const g=f/n,v=P+g*(Math.PI/2),S=t-s+s*Math.cos(v),b=d-s+s*Math.sin(v);h.push(new O(S,b))}const M=new Ot(h,o,u,p);if(c)this.copy(M);else{const f=new ut(t-s,o,u,p);f.rotateX(-Math.PI/2),f.translate(0,d,0);const g=new ut(e-s,o,u,p);g.rotateX(Math.PI/2),g.translate(0,-d,0);const v=Et([M,f,g]);this.copy(v)}this.computeVertexNormals()}}const Mt=new a(1,1,1);var j;(function(r){r[r.SnapTurn=1]="SnapTurn",r[r.SmoothTurn=2]="SmoothTurn"})(j||(j={}));class st extends Y({},{turningMethod:{type:m.Int8,default:j.SnapTurn},turningAngle:{type:m.Float32,default:45},turningSpeed:{type:m.Float32,default:180},microGestureControlsEnabled:{type:m.Boolean,default:!1},inputProvider:{type:m.Object,default:void 0}}){constructor(){super(...arguments),this.turnSignals=new Ht,this.leftSignal=new H(new Pt(.004,.012,.022,4,.004).rotateZ(Math.PI/2)),this.rightSignal=new H(new Pt(.004,.012,.022,4,.004).rotateZ(-Math.PI/2)),this.playerHeadPosition=new a}init(){this.inputProvider=dt("TurnSystem",this.config.inputProvider.value),this.turnSignals.add(this.leftSignal,this.rightSignal),this.leftSignal.position.set(-.015,.02,0),this.rightSignal.position.set(.055,.02,0),this.cleanupFuncs.push(this.config.turningMethod.subscribe(t=>{t===j.SmoothTurn?this.turnSignals.removeFromParent():this.player.raySpaces.right.add(this.turnSignals)}))}destroy(){super.destroy(),this.turnSignals.removeFromParent()}update(t){this.config.turningMethod.value===j.SmoothTurn?this.updateSmooth(t):this.updateSnap(t)}updateSmooth(t){const e=this.inputProvider.getTurnAxis(),i=this.config.turningSpeed.value/180*Math.PI;e!==0&&this.player.rotateY(-e*i*t)}updateSnap(t){const e=this.config.turningAngle.value/180*Math.PI,i=this.inputProvider.shouldShowTurnSignals(this.config.microGestureControlsEnabled.value);this.turnSignals.visible=i,i?(this.player.head.getWorldPosition(this.playerHeadPosition),this.turnSignals.lookAt(this.playerHeadPosition)):this.turnSignals.visible=!1;const n=this.inputProvider.getTurnLeftDown(this.config.microGestureControlsEnabled.value),s=this.inputProvider.getTurnRightDown(this.config.microGestureControlsEnabled.value);n?(this.player.rotateY(e),this.turnSignals.visible&&this.leftSignal.scale.setScalar(1.5)):s&&(this.player.rotateY(-e),this.turnSignals.visible&&this.rightSignal.scale.setScalar(1.5)),this.turnSignals.visible&&(this.leftSignal.scale.lerp(Mt,5*t),this.rightSignal.scale.lerp(Mt,5*t))}}class le extends Y({envs:{required:[L]}},{initialPlayerPosition:{type:m.Vec3,default:[0,0,0]},useWorker:{type:m.Boolean,default:!0},comfortAssist:{type:m.Float32,default:.5},slidingSpeed:{type:m.Float32,default:5},turningMethod:{type:m.Int8,default:j.SnapTurn},turningAngle:{type:m.Float32,default:45},turningSpeed:{type:m.Float32,default:180},rayGravity:{type:m.Float32,default:-.4},maxDropDistance:{type:m.Float32,default:5},jumpHeight:{type:m.Float32,default:1.5},jumpCooldown:{type:m.Float32,default:.1},enableJumping:{type:m.Boolean,default:!0},browserControls:{type:m.Object,default:!1}}){constructor(){super(...arguments),this.microGestureControlsEnabled=!1}setPlayerPosition(t){var e,i;(e=this.requestedPlayerPosition)!==null&&e!==void 0||(this.requestedPlayerPosition=new a),this.requestedPlayerPosition.copy(t),this.config.initialPlayerPosition.value=t.toArray(),this.player.position.copy(t),!((i=this.locomotor)===null||i===void 0)&&i.isInitialized()&&this.locomotor.teleport(t)}init(){this.player.position.fromArray(this.config.initialPlayerPosition.value),this.cleanupFuncs.push(this.world.onAuthoredPlayerPosition(t=>{this.setPlayerPosition(t)})),this.inputProvider=new Dt(this.world),this.inputProvider.enableBrowserControls(this.config.browserControls.value),this.world.registerSystem(st,{configData:{turningMethod:this.config.turningMethod.value,turningAngle:this.config.turningAngle.value,turningSpeed:this.config.turningSpeed.value,microGestureControlsEnabled:!1,inputProvider:this.inputProvider}}),this.turnSystem=this.world.getSystem(st),this.initLocomotor().then(()=>{this.cleanupFuncs.push(this.config.rayGravity.subscribe(t=>{this.locomotor.updateConfig({rayGravity:t}),this.teleportSystem&&(this.teleportSystem.config.rayGravity.value=t)}),this.config.slidingSpeed.subscribe(t=>{this.slideSystem&&(this.slideSystem.config.maxSpeed.value=t)}),this.config.comfortAssist.subscribe(t=>{this.slideSystem&&(this.slideSystem.config.comfortAssist.value=t)}),this.config.turningMethod.subscribe(t=>{this.turnSystem.config.turningMethod.value=t}),this.config.turningAngle.subscribe(t=>{this.turnSystem.config.turningAngle.value=t}),this.config.turningSpeed.subscribe(t=>{this.turnSystem.config.turningSpeed.value=t}),this.config.maxDropDistance.subscribe(t=>{this.locomotor.updateConfig({maxDropDistance:t})}),this.config.jumpHeight.subscribe(t=>{this.locomotor.updateConfig({jumpHeight:t})}),this.config.jumpCooldown.subscribe(t=>{this.locomotor.updateConfig({jumpCooldown:t})}),this.config.enableJumping.subscribe(t=>{this.slideSystem&&(this.slideSystem.config.enableJumping.value=t)}))}),this.cleanupFuncs.push(this.queries.envs.subscribe("qualify",t=>{this.addEnvironmentToEngine(t)}),this.queries.envs.subscribe("disqualify",t=>{this.removeEnvironmentFromEngine(t)}))}async initLocomotor(){var t,e;const i={initialPlayerPosition:(e=(t=this.requestedPlayerPosition)===null||t===void 0?void 0:t.clone())!==null&&e!==void 0?e:new a().fromArray(this.config.initialPlayerPosition.value),rayGravity:this.config.rayGravity.value,maxDropDistance:this.config.maxDropDistance.value,jumpHeight:this.config.jumpHeight.value,jumpCooldown:this.config.jumpCooldown.value,useWorker:this.config.useWorker.value};this.locomotor=new Zt(i),await this.locomotor.initialize(),this.requestedPlayerPosition!=null&&(this.locomotor.teleport(this.requestedPlayerPosition),this.player.position.copy(this.requestedPlayerPosition)),this.world.registerSystem(nt,{configData:{rayGravity:this.config.rayGravity.value,locomotor:this.locomotor,inputProvider:this.inputProvider,microGestureControlsEnabled:!1}}),this.world.registerSystem($,{configData:{maxSpeed:this.config.slidingSpeed.value,comfortAssist:this.config.comfortAssist.value,enableJumping:this.config.enableJumping.value,locomotor:this.locomotor,inputProvider:this.inputProvider}}),this.teleportSystem=this.world.getSystem(nt),this.slideSystem=this.world.getSystem($);for(const n of this.queries.envs.entities)this.addEnvironmentToEngine(n)}addEnvironmentToEngine(t){var e;if(!(!((e=this.locomotor)===null||e===void 0)&&e.isInitialized())||t.getValue(L,"_initialized"))return;const i=t.object3D;if(!i?.isObject3D)return;const n=t.getValue(L,"type");if(n!==null)try{const s=this.locomotor.addEnvironment(i,n);t.setValue(L,"_envHandle",s),t.setValue(L,"_initialized",!0)}catch(s){console.error("Failed to add environment to locomotion engine:",s)}}removeEnvironmentFromEngine(t){if(!this.locomotor)return;const e=t.getValue(L,"_envHandle");e!==0&&e!==null&&this.locomotor.removeEnvironment(e)}update(t){if(this.locomotor&&(this.locomotor.updateKinematicEnvironments(),this.locomotor.update(t),this.player.position.copy(this.locomotor.position),this.input.xr.isPrimary("hand","right"))){const e=this.input.xr.gamepads.right;e&&(e.getButtonDownByIdx(7)?this.microGestureControlsEnabled||(this.microGestureControlsEnabled=!0,this.turnSystem&&(this.turnSystem.config.microGestureControlsEnabled.value=!0),this.teleportSystem&&(this.teleportSystem.config.microGestureControlsEnabled.value=!0)):e.getButtonDownByIdx(8)&&this.microGestureControlsEnabled&&(this.microGestureControlsEnabled=!1,this.turnSystem&&(this.turnSystem.config.microGestureControlsEnabled.value=!1),this.teleportSystem&&(this.teleportSystem.config.microGestureControlsEnabled.value=!1)))}}destroy(){super.destroy(),this.locomotor&&this.locomotor.terminate(),this.world.unregisterSystem(st),this.teleportSystem&&this.world.unregisterSystem(nt),this.slideSystem&&this.world.unregisterSystem($)}}function me(r,t){const e=Rt();r.registerSystem(le,{priority:-5,configData:t||!e?qt({useWorker:e?t?.useWorker:!1,initialPlayerPosition:t?.initialPlayerPosition,comfortAssist:t?.comfortAssistLevel,turningMethod:t?.turningMethod,enableJumping:t?.enableJumping,browserControls:t?.browserControls}):void 0})}export{me as install};
