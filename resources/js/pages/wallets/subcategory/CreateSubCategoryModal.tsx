import SubCategoryForm from './SubCategoryForm';
import type { SubCategoryCreateModalProps } from './types';

export default function CreateSubCategoryModal(props: SubCategoryCreateModalProps) {
    return <SubCategoryForm {...props} />;
}
