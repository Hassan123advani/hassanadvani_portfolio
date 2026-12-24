import Icon from './Icon.jsx';

export default function PauseButton({ paused, onToggle }) {
  return (
    <button type="button" className="motion-pause" onClick={onToggle} aria-label={paused ? 'Play background animation' : 'Pause background animation'}>
      <Icon name={paused ? 'play' : 'pause'} size={16} />
    </button>
  );
}
