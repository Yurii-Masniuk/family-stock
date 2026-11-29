import css from './ProductItem.module.css';

interface ProductItemProps{
    element: Product,
    isActive: boolean,
    owner: Member,
};

const ProductItem = ({element, isActive, owner}:ProductItemProps) => {
    return (
        <li className={css.wrapper}>
            <h4>{element.category}</h4>

            <div>
                {isActive}
            </div>
          
            <div>              
                <p>element.name</p>
                <p>{owner}</p>
            </div>

            <div>
                {element.quality} {element.pcs}
            </div>

            <button>
                delete
            </button>
      
        </li>
    );
};

export default ProductItem;