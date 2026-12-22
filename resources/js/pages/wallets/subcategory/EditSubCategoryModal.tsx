import SubCategoryForm from './SubCategoryForm';
import type { SubCategoryEditModalProps } from './types';

export default function EditSubCategoryModal(props: SubCategoryEditModalProps) {
    return props.subcategory ? <SubCategoryForm {...props} /> : null;
}
