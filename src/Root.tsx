import React from 'react';
import {Composition} from 'remotion';
import {Video} from './Video';
import data from './data.json';

export const Root: React.FC = () => <Composition id="Prueba" component={Video} durationInFrames={data.total} fps={data.fps} width={1920} height={1080} />;
