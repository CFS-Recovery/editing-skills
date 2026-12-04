import React from 'react';
import {AbsoluteFill, interpolate, OffthreadVideo, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {M, soft} from './brand';

export type Scene = React.FC<{from: number; to: number}>;

// One stretch of the source short, in source seconds. `scene` draws over it (none = on camera).
// The source video and its audio play once, continuous and untouched, under everything:
// never pause the video and never slow the audio (Miguel, Oct 20).
export type Segment = {src: [number, number]; scene?: Scene};

export const editFrames = (segments: Segment[], fps: number) => Math.round(segments[segments.length - 1].src[1] * fps);

const FadeIn: React.FC<{frames: number; children: React.ReactNode}> = ({frames, children}) => {
	const frame = useCurrentFrame();
	const opacity = interpolate(frame, [0, frames], [0, 1], {extrapolateRight: 'clamp', easing: soft});
	return <AbsoluteFill style={{opacity}}>{children}</AbsoluteFill>;
};

// Back on camera after a graphic: the source dissolves in over it (otherwise the graphic would hold
// M.xfade past its end and then hard-cut). Muted: the base video below carries the audio.
const makeOnCamera = (src: string): Scene => {
	const OnCamera: Scene = ({from}) => {
		const {fps} = useVideoConfig();
		return <OffthreadVideo src={staticFile(src)} startFrom={Math.round(from * fps)} muted style={{width: 1080, height: 1920}} />;
	};
	return OnCamera;
};

// Each scene dissolves in over M.xfade while the previous one keeps playing underneath.
// A plain (on-camera) segment that follows a graphic gets an automatic on-camera dissolve.
export const SegmentedEdit: React.FC<{src: string; segments: Segment[]}> = ({src, segments}) => {
	const {fps} = useVideoConfig();
	const xf = Math.round(M.xfade * fps);
	const onCamera = React.useMemo(() => makeOnCamera(src), [src]);
	return (
		<AbsoluteFill style={{backgroundColor: '#000'}}>
			<OffthreadVideo src={staticFile(src)} style={{width: 1080, height: 1920}} /> {/* sized: some sources are 720x1280 */}
			{segments.map(({src: [a, b], scene}, i) => {
				const SceneC = scene ?? (i > 0 && segments[i - 1].scene ? onCamera : undefined);
				if (!SceneC) return null;
				const f0 = Math.round(a * fps);
				const f1 = Math.round(b * fps);
				return (
					<Sequence key={i} from={f0} durationInFrames={f1 - f0 + xf}>
						{f0 === 0 ? (
							// A scene that opens the video is fully on at frame 0 (the first frame is the thumbnail, Oct 25).
							<SceneC from={0} to={f1 / fps} />
						) : (
							<FadeIn frames={xf}>
								<SceneC from={f0 / fps} to={f1 / fps} />
							</FadeIn>
						)}
					</Sequence>
				);
			})}
		</AbsoluteFill>
	);
};
