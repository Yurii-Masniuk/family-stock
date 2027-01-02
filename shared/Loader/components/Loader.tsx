import css from './Loader.module.css';

interface LoaderProps{
    text?: string,
};

const Loader = ({ text = 'Завантаження...' }: LoaderProps) => {
    return (
        <p className={css.loadingText} role="status" aria-live="polite">
            {text}
        </p>
    );
};

export default Loader;