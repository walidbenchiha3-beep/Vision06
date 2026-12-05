import {Composition} from 'remotion';
import {Futuriste, futuristeSchemaDefaults, ProjetProps} from './Futuriste';

export const FPS = 60;
export const LARGEUR = 1080;
export const HAUTEUR = 1920;

export const Root: React.FC = () => (
  <Composition
    id="Futuriste"
    component={Futuriste}
    fps={FPS}
    width={LARGEUR}
    height={HAUTEUR}
    durationInFrames={Math.round(futuristeSchemaDefaults.dureeSecondes * FPS)}
    defaultProps={futuristeSchemaDefaults}
    calculateMetadata={({props}: {props: ProjetProps}) => ({
      durationInFrames: Math.max(1, Math.round(props.dureeSecondes * FPS)),
    })}
  />
);
