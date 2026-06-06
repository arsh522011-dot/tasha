import { collection, doc, setDoc, deleteDoc, getDocs, query, onSnapshot } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from './firebase';
import { PRODUCTS, Product } from '../constants';

const PRODUCTS_COLLECTION = 'products';

/**
 * Normalizes and parses products fetched from Firestore or static constants.
 */
export const normalizeProduct = (docId: string, data: any): Product => {
  let rawPrice = data.price || '₹0';
  if (rawPrice.startsWith('$')) {
    rawPrice = rawPrice.replace('$', '₹');
  }
  return {
    id: docId,
    name: data.name || '',
    price: rawPrice,
    rating: typeof data.rating === 'number' ? data.rating : 4.8,
    image: data.image || '',
    description: data.description || '',
    category: data.category || 'General',
  };
};

/**
 * Helper to get soft-deleted static / heritage product IDs from LocalStorage.
 */
export const getDeletedHeritageIds = (): string[] => {
  if (typeof window === 'undefined') return [];
  try {
    const list = localStorage.getItem('deleted_heritage_products');
    return list ? JSON.parse(list) : [];
  } catch (e) {
    return [];
  }
};

/**
 * Saves a soft-deleted heritage / static product ID.
 */
export const saveDeletedHeritageId = (id: string) => {
  if (typeof window === 'undefined') return;
  try {
    const list = getDeletedHeritageIds();
    if (!list.includes(id)) {
      list.push(id);
      localStorage.setItem('deleted_heritage_products', JSON.stringify(list));
    }
  } catch (e) {
    console.error(e);
  }
};

/**
 * Fetches all products from Firestore, falling back to static constants if empty.
 */
export async function fetchAllProducts(): Promise<Product[]> {
  try {
    const q = query(collection(db, PRODUCTS_COLLECTION));
    const snapshot = await getDocs(q);
    
    const firestoreProducts = snapshot.empty ? [] : snapshot.docs.map(d => normalizeProduct(d.id, d.data()));
    
    // We can also merge them so that both the static ones and the newly added ones are listed,
    // avoiding duplicate IDs if any static product has the same ID
    const merged = [...firestoreProducts];
    
    for (const staticProd of PRODUCTS) {
      if (!merged.some(p => p.id === staticProd.id)) {
        merged.push(staticProd);
      }
    }
    
    const deletedIds = getDeletedHeritageIds();
    return merged.filter(p => !deletedIds.includes(p.id));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, PRODUCTS_COLLECTION);
    const deletedIds = getDeletedHeritageIds();
    return PRODUCTS.filter(p => !deletedIds.includes(p.id));
  }
}

/**
 * Creates a real-time subscription to products merging Firestore & static products.
 * @param callback Callback function receiving dynamic products
 */
export function subscribeProducts(callback: (products: Product[]) => void) {
  try {
    const q = query(collection(db, PRODUCTS_COLLECTION));
    
    const emit = (firestoreProducts: Product[]) => {
      const merged = [...firestoreProducts];
      for (const staticProd of PRODUCTS) {
        if (!merged.some(p => p.id === staticProd.id)) {
          merged.push(staticProd);
        }
      }
      const deletedIds = getDeletedHeritageIds();
      callback(merged.filter(p => !deletedIds.includes(p.id)));
    };

    let latestFirestoreProducts: Product[] = [];

    const handleHeritageUpdate = () => {
      emit(latestFirestoreProducts);
    };

    if (typeof window !== 'undefined') {
      window.addEventListener('heritage_products_changed', handleHeritageUpdate);
    }

    const unsubSnapshot = onSnapshot(q, (snapshot) => {
      try {
        latestFirestoreProducts = snapshot.docs.map(d => normalizeProduct(d.id, d.data()));
        emit(latestFirestoreProducts);
      } catch (innerError) {
        console.error('Error parsing Firestore products snapshot:', innerError);
        const deletedIds = getDeletedHeritageIds();
        callback(PRODUCTS.filter(p => !deletedIds.includes(p.id)));
      }
    }, (error) => {
      console.error('Error fetching products from Firestore:', error);
      const deletedIds = getDeletedHeritageIds();
      callback(PRODUCTS.filter(p => !deletedIds.includes(p.id)));
    });

    return () => {
      unsubSnapshot();
      if (typeof window !== 'undefined') {
        window.removeEventListener('heritage_products_changed', handleHeritageUpdate);
      }
    };
  } catch (error) {
    console.error('Synchronous error in subscribeProducts initialization:', error);
    const deletedIds = getDeletedHeritageIds();
    callback(PRODUCTS.filter(p => !deletedIds.includes(p.id)));
    return () => {};
  }
}

/**
 * Saves a new custom product to Firestore.
 * @param product Partial product object
 */
export async function addProductToFirestore(product: Omit<Product, 'id'>) {
  // Generate random stable, valid alphanumeric product ID
  const newId = `PROD-${Math.floor(100000 + Math.random() * 900000)}`;
  
  // Format price if it doesn't already have currency symbol
  let formattedPrice = product.price ? product.price.trim() : '';
  if (formattedPrice) {
    if (formattedPrice.startsWith('$')) {
      formattedPrice = formattedPrice.replace('$', '₹');
    }
    if (!formattedPrice.startsWith('₹')) {
      formattedPrice = `₹${formattedPrice}`;
    }
  }

  const productData = {
    name: product.name,
    price: formattedPrice || '₹25,000',
    image: product.image,
    category: product.category || 'General',
    description: product.description || 'A rare, limited-run fragrance curation from Maison Tasha.',
    rating: product.rating || 5.0,
    stock: 50
  };

  try {
    await setDoc(doc(db, PRODUCTS_COLLECTION, newId), productData);
    return { id: newId, ...productData };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `${PRODUCTS_COLLECTION}/${newId}`);
    throw error;
  }
}

/**
 * Deletes a product from Firestore (static products are soft-deleted locally).
 * @param productId The ID of the product
 */
export async function deleteProductFromFirestore(productId: string) {
  // Check if it is a default static / heritage product
  const isStatic = PRODUCTS.some(p => p.id === productId);
  if (isStatic) {
    saveDeletedHeritageId(productId);
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('heritage_products_changed'));
    }
    return;
  }

  try {
    await deleteDoc(doc(db, PRODUCTS_COLLECTION, productId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `${PRODUCTS_COLLECTION}/${productId}`);
    throw error;
  }
}
