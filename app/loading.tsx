import css from './loading.module.css';

const Loading = () => {
    return (
        <p className={css.loadingText} role="status" aria-live="polite">
            Завантаження...
        </p>
    );
};

export default Loading;