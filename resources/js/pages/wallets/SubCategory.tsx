import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Inertia } from '@inertiajs/inertia';
import { Head } from '@inertiajs/react';
import { useState } from 'react';
import CreateSubCategoryModal from './subcategory/CreateSubCategoryModal';
import EditSubCategoryModal from './subcategory/EditSubCategoryModal';
import ShowSubCategoryModal from './subcategory/ShowSubCategoryModal';
import SubCategoryTable from './subcategory/SubCategoryTable';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Wallet-SubCategory - Index',
        href: '/walletsubcat',
    },
];

export default function SubCategory({ subcategories, categories }) {
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const [modal, setModal] = useState({
        isOpen: false,
        type: '' as 'show' | 'edit' | '',
        subcategory: null as any,
    });

    const handleDelete = (id: number) => {
        if (confirm('Are you sure you want to delete this subcategory?')) {
            Inertia.delete(`/walletsubcat/${id}`);
        }
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Wallet Subcategories" />
            <div className="container mt-5 ml-8">
                <button
                    onClick={() => setIsCreateModalOpen(true)}
                    className="rounded-lg bg-blue-700 px-5 py-2.5 text-center text-sm font-medium text-white"
                >
                    Create Subcategory
                </button>

                <SubCategoryTable
                    subcategories={subcategories}
                    onView={(subcategory) => setModal({ isOpen: true, type: 'show', subcategory })}
                    onEdit={(subcategory) => setModal({ isOpen: true, type: 'edit', subcategory })}
                    onDelete={handleDelete}
                />

                <CreateSubCategoryModal isOpen={isCreateModalOpen} onClose={() => setIsCreateModalOpen(false)} categories={categories} />

                {modal.type === 'show' && modal.subcategory && (
                    <ShowSubCategoryModal
                        isOpen={modal.isOpen}
                        onClose={() => setModal({ isOpen: false, type: '', subcategory: null })}
                        subcategory={modal.subcategory}
                    />
                )}

                {modal.type === 'edit' && modal.subcategory && (
                    <EditSubCategoryModal
                        isOpen={modal.isOpen}
                        onClose={() => setModal({ isOpen: false, type: '', subcategory: null })}
                        subcategory={modal.subcategory}
                        categories={categories}
                    />
                )}
            </div>
        </AppLayout>
    );
}

// import AppLayout from '@/layouts/app-layout';
// import { type BreadcrumbItem } from '@/types';
// import { Inertia } from '@inertiajs/inertia';
// import { Head, useForm } from '@inertiajs/react';
// import { Plus } from 'lucide-react';
// import { useState } from 'react';

// // Define breadcrumbs for navigation
// const breadcrumbs: BreadcrumbItem[] = [
//     {
//         title: 'Wallet-SubCategory - Index',
//         href: '/walletsubcat',
//     },
// ];

// // Interface for SubCategory, reflecting the database schema with relationships
// interface SubCategory {
//     id: number;
//     category_id: number;
//     name: string;
//     nature: string;
//     subcat_icon?: string;
//     color?: string;
//     user: { name: string };
//     category: { id: number; name: string };
// }

// // Component definition
// export default function SubCategory({ subcategories, categories }: { subcategories: SubCategory[]; categories: { id: number; name: string }[] }) {
//     // State for create modal
//     const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

//     // State for show/edit modal
//     const [modal, setModal] = useState<{
//         isOpen: boolean;
//         type: 'show' | 'edit' | '';
//         subcategory: SubCategory | null;
//     }>({
//         isOpen: false,
//         type: '',
//         subcategory: null,
//     });

//     // Form hook for creating a subcategory
//     const {
//         data: createData,
//         setData: setCreateData,
//         errors: createErrors,
//         post,
//         reset: resetCreate,
//         processing: createProcessing,
//     } = useForm({
//         category_id: categories[0]?.id || 0, // Default to first category or 0
//         name: '',
//         nature: 'none',
//         subcat_icon: '',
//         color: '',
//     });

//     // Handle create form submission
//     const submitCreate = (e: React.FormEvent) => {
//         e.preventDefault();
//         post('/walletsubcat', {
//             onSuccess: () => {
//                 resetCreate();
//                 setIsCreateModalOpen(false);
//             },
//         });
//     };

//     // Handle delete action
//     const handleDelete = (id: number) => {
//         if (confirm('Are you sure you want to delete this subcategory?')) {
//             Inertia.delete(`/walletsubcat/${id}`);
//         }
//     };

//     return (
//         <AppLayout breadcrumbs={breadcrumbs}>
//             <Head title="Wallet Subcategories" />
//             <div className="container mt-5 ml-8">
//                 {/* Create Modal Toggle Button */}
//                 <button
//                     onClick={() => setIsCreateModalOpen(true)}
//                     className="rounded-lg bg-blue-700 px-5 py-2.5 text-center text-sm font-medium text-white hover:bg-blue-800 focus:ring-4 focus:ring-blue-300 focus:outline-none dark:bg-blue-600 dark:hover:bg-blue-700 dark:focus:ring-blue-800"
//                     type="button"
//                 >
//                     <Plus /> Create Subcategory
//                 </button>

//                 <p className="mt-4">
//                     Total: <span className="rounded-2xl bg-green-400 px-2 py-2">{subcategories.length}</span>
//                 </p>

//                 {/* Create Modal */}
//                 {isCreateModalOpen && (
//                     <div className="bg-opacity-25 fixed inset-0 z-50 flex items-center justify-center" onClick={() => setIsCreateModalOpen(false)}>
//                         <div
//                             className="relative w-full max-w-md rounded-lg bg-white p-4 shadow dark:bg-gray-700"
//                             onClick={(e) => e.stopPropagation()}
//                         >
//                             <div className="flex items-center justify-between rounded-t border-b p-4 dark:border-gray-600">
//                                 <h3 className="text-xl font-semibold text-gray-900 dark:text-white">Create Subcategory</h3>
//                                 <button
//                                     type="button"
//                                     className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-transparent text-sm text-gray-400 hover:bg-gray-200 hover:text-gray-900 dark:hover:bg-gray-600 dark:hover:text-white"
//                                     onClick={() => setIsCreateModalOpen(false)}
//                                 >
//                                     <svg className="h-3 w-3" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 14 14">
//                                         <path
//                                             stroke="currentColor"
//                                             strokeLinecap="round"
//                                             strokeLinejoin="round"
//                                             strokeWidth="2"
//                                             d="m1 1 6 6m0 0 6 6M7 7l6-6M7 7l-6 6"
//                                         />
//                                     </svg>
//                                     <span className="sr-only">Close modal</span>
//                                 </button>
//                             </div>
//                             <div className="space-y-4 p-4">
//                                 <form onSubmit={submitCreate} className="grid grid-cols-1 gap-4">
//                                     <div>
//                                         <label htmlFor="category_id" className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
//                                             Parent Category
//                                         </label>
//                                         <select
//                                             id="category_id"
//                                             name="category_id"
//                                             value={createData.category_id}
//                                             onChange={(e) => setCreateData('category_id', parseInt(e.target.value))}
//                                             className="block w-full rounded-md border border-gray-300 bg-neutral-100 px-3 py-2 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 focus:outline-none sm:text-sm dark:bg-neutral-900"
//                                         >
//                                             {categories.map((cat) => (
//                                                 <option key={cat.id} value={cat.id}>
//                                                     {cat.name}
//                                                 </option>
//                                             ))}
//                                         </select>
//                                         {createErrors.category_id && <div className="mt-1 text-sm text-red-500">{createErrors.category_id}</div>}
//                                     </div>

//                                     <div>
//                                         <label htmlFor="name" className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
//                                             Subcategory Name
//                                         </label>
//                                         <input
//                                             type="text"
//                                             id="name"
//                                             name="name"
//                                             value={createData.name}
//                                             onChange={(e) => setCreateData('name', e.target.value)}
//                                             className="block w-full rounded-md border border-gray-300 bg-neutral-100 px-3 py-2 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 focus:outline-none sm:text-sm dark:bg-neutral-900"
//                                         />
//                                         {createErrors.name && <div className="mt-1 text-sm text-red-500">{createErrors.name}</div>}
//                                     </div>

//                                     <div>
//                                         <label htmlFor="nature" className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
//                                             Nature
//                                         </label>
//                                         <select
//                                             id="nature"
//                                             name="nature"
//                                             value={createData.nature}
//                                             onChange={(e) => setCreateData('nature', e.target.value)}
//                                             className="block w-full rounded-md border border-gray-300 bg-neutral-100 px-3 py-2 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 focus:outline-none sm:text-sm dark:bg-neutral-900"
//                                         >
//                                             <option value="none">None</option>
//                                             <option value="want">Want</option>
//                                             <option value="must">Must</option>
//                                             <option value="need">Need</option>
//                                         </select>
//                                         {createErrors.nature && <div className="mt-1 text-sm text-red-500">{createErrors.nature}</div>}
//                                     </div>

//                                     <div>
//                                         <label htmlFor="subcat_icon" className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
//                                             Subcategory Icon
//                                         </label>
//                                         <input
//                                             type="text"
//                                             id="subcat_icon"
//                                             name="subcat_icon"
//                                             value={createData.subcat_icon}
//                                             onChange={(e) => setCreateData('subcat_icon', e.target.value)}
//                                             className="block w-full rounded-md border border-gray-300 bg-neutral-100 px-3 py-2 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 focus:outline-none sm:text-sm dark:bg-neutral-900"
//                                         />
//                                         {createErrors.subcat_icon && <div className="mt-1 text-sm text-red-500">{createErrors.subcat_icon}</div>}
//                                     </div>

//                                     <div>
//                                         <label htmlFor="color" className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
//                                             Color
//                                         </label>
//                                         <input
//                                             type="color"
//                                             id="color"
//                                             name="color"
//                                             value={createData.color}
//                                             onChange={(e) => setCreateData('color', e.target.value)}
//                                             className="block w-full rounded-md border border-gray-300 bg-neutral-100 px-3 py-2 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 focus:outline-none sm:text-sm dark:bg-neutral-900"
//                                         />
//                                         {createErrors.color && <div className="mt-1 text-sm text-red-500">{createErrors.color}</div>}
//                                     </div>

//                                     <button
//                                         type="submit"
//                                         disabled={createProcessing}
//                                         className="rounded bg-blue-500 px-4 py-2 text-white hover:bg-blue-600 disabled:bg-blue-300"
//                                     >
//                                         {createProcessing ? 'Processing...' : 'Create Subcategory'}
//                                     </button>
//                                 </form>
//                             </div>
//                         </div>
//                     </div>
//                 )}

//                 {/* Subcategories Table */}
//                 <div className="mt-6 flex flex-col">
//                     <div className="overflow-x-auto sm:-mx-6 lg:-mx-8">
//                         <div className="inline-block min-w-full py-2 sm:px-6 lg:px-8">
//                             <div className="overflow-hidden">
//                                 <table className="text-surface min-w-full text-left text-sm font-light dark:text-white">
//                                     <thead className="border-b border-neutral-200 font-medium dark:border-white/10 dark:bg-neutral-500">
//                                         <tr>
//                                             <th scope="col" className="px-6 py-4">
//                                                 #
//                                             </th>
//                                             <th scope="col" className="px-6 py-4">
//                                                 Name
//                                             </th>
//                                             <th scope="col" className="px-6 py-4">
//                                                 Parent Category
//                                             </th>
//                                             <th scope="col" className="px-6 py-4">
//                                                 Nature
//                                             </th>
//                                             <th scope="col" className="px-6 py-4">
//                                                 User
//                                             </th>
//                                             <th scope="col" className="px-6 py-4">
//                                                 Icon
//                                             </th>
//                                             <th scope="col" className="px-6 py-4">
//                                                 Color
//                                             </th>
//                                             <th scope="col" className="px-6 py-4">
//                                                 Actions
//                                             </th>
//                                         </tr>
//                                     </thead>
//                                     <tbody>
//                                         {subcategories.map((subcat, index) => (
//                                             <tr
//                                                 key={subcat.id}
//                                                 className="border-b border-neutral-200 transition duration-300 ease-in-out dark:border-white/10"
//                                             >
//                                                 <td className="px-6 py-4 font-medium whitespace-nowrap">{index + 1}</td>
//                                                 <td className="px-6 py-4 whitespace-nowrap">{subcat.name}</td>
//                                                 <td className="px-6 py-4 whitespace-nowrap">{subcat.category.name}</td>
//                                                 <td className="px-6 py-4 whitespace-nowrap">{subcat.nature}</td>
//                                                 <td className="px-6 py-4 whitespace-nowrap">{subcat.user.name}</td>
//                                                 <td className="px-6 py-4 whitespace-nowrap">{subcat.subcat_icon || 'N/A'}</td>
//                                                 <td className="px-6 py-4 whitespace-nowrap">
//                                                     {subcat.color || 'N/A'}
//                                                     <div
//                                                         style={{
//                                                             backgroundColor: subcat.color || '#ffffff',
//                                                             width: '40px',
//                                                             height: '20px',
//                                                             borderRadius: '10px',
//                                                         }}
//                                                     ></div>
//                                                 </td>
//                                                 <td className="px-6 py-4 whitespace-nowrap">
//                                                     <button
//                                                         onClick={() => setModal({ isOpen: true, type: 'show', subcategory: subcat })}
//                                                         className="mr-2 cursor-pointer rounded bg-blue-500 px-4 py-2"
//                                                     >
//                                                         View
//                                                     </button>
//                                                     <button
//                                                         onClick={() => setModal({ isOpen: true, type: 'edit', subcategory: subcat })}
//                                                         className="mr-2 cursor-pointer rounded bg-yellow-500 px-4 py-2"
//                                                     >
//                                                         Edit
//                                                     </button>
//                                                     <button
//                                                         onClick={() => handleDelete(subcat.id)}
//                                                         className="cursor-pointer rounded bg-red-500 px-4 py-2"
//                                                     >
//                                                         Delete
//                                                     </button>
//                                                 </td>
//                                             </tr>
//                                         ))}
//                                     </tbody>
//                                 </table>
//                             </div>
//                         </div>
//                     </div>
//                 </div>

//                 {/* Show/Edit Modal */}
//                 {modal.isOpen && (
//                     <div
//                         className="bg-opacity-25 fixed inset-0 z-50 flex items-center justify-center"
//                         onClick={() => setModal({ isOpen: false, type: '', subcategory: null })}
//                     >
//                         <div
//                             className="relative w-full max-w-md rounded-lg bg-white p-4 shadow dark:bg-gray-700"
//                             onClick={(e) => e.stopPropagation()}
//                         >
//                             {modal.type === 'show' && (
//                                 <ShowModal
//                                     subcategory={modal.subcategory!}
//                                     onClose={() => setModal({ isOpen: false, type: '', subcategory: null })}
//                                 />
//                             )}
//                             {modal.type === 'edit' && (
//                                 <EditModal
//                                     subcategory={modal.subcategory!}
//                                     categories={categories}
//                                     onClose={() => setModal({ isOpen: false, type: '', subcategory: null })}
//                                 />
//                             )}
//                         </div>
//                     </div>
//                 )}
//             </div>
//         </AppLayout>
//     );
// }

// // Show Modal Component
// const ShowModal = ({ subcategory, onClose }: { subcategory: SubCategory; onClose: () => void }) => (
//     <div>
//         <h3 className="mb-4 text-lg font-bold">Subcategory Details</h3>
//         <p>
//             <strong>Parent Category:</strong> {subcategory.category.name}
//         </p>
//         <p>
//             <strong>Name:</strong> {subcategory.name}
//         </p>
//         <p>
//             <strong>Nature:</strong> {subcategory.nature}
//         </p>
//         <p>
//             <strong>Icon:</strong> {subcategory.subcat_icon || 'N/A'}
//         </p>
//         <p>
//             <strong>Color:</strong> {subcategory.color || 'N/A'}
//             <div
//                 style={{
//                     backgroundColor: subcategory.color || '#ffffff',
//                     width: '70px',
//                     height: '20px',
//                     borderRadius: '10px',
//                     marginLeft: '50px',
//                 }}
//             ></div>
//         </p>
//         <button onClick={onClose} className="mt-4 rounded bg-gray-500 px-4 py-2 text-white hover:bg-gray-600">
//             Close
//         </button>
//     </div>
// );

// // Edit Modal Component
// const EditModal = ({
//     subcategory,
//     categories,
//     onClose,
// }: {
//     subcategory: SubCategory;
//     categories: { id: number; name: string }[];
//     onClose: () => void;
// }) => {
//     const { data, setData, put, processing, errors } = useForm({
//         category_id: subcategory.category_id,
//         name: subcategory.name,
//         nature: subcategory.nature,
//         subcat_icon: subcategory.subcat_icon || '',
//         color: subcategory.color || '',
//     });

//     const submit = (e: React.FormEvent) => {
//         e.preventDefault();
//         put(`/walletsubcat/${subcategory.id}`, {
//             onSuccess: () => onClose(),
//         });
//     };

//     return (
//         <form onSubmit={submit}>
//             <h3 className="mb-4 text-lg font-bold">Edit Subcategory</h3>
//             <div className="mb-4">
//                 <label className="mb-1 block">Parent Category</label>
//                 <select
//                     value={data.category_id}
//                     onChange={(e) => setData('category_id', parseInt(e.target.value))}
//                     className="w-full rounded border bg-white p-2 text-gray-900 dark:bg-gray-700 dark:text-white"
//                 >
//                     {categories.map((cat) => (
//                         <option key={cat.id} value={cat.id}>
//                             {cat.name}
//                         </option>
//                     ))}
//                 </select>
//                 {errors.category_id && <div className="text-sm text-red-500">{errors.category_id}</div>}
//             </div>
//             <div className="mb-4">
//                 <label className="mb-1 block">Subcategory Name</label>
//                 <input type="text" value={data.name} onChange={(e) => setData('name', e.target.value)} className="w-full rounded border p-2" />
//                 {errors.name && <div className="text-sm text-red-500">{errors.name}</div>}
//             </div>
//             <div className="mb-4">
//                 <label className="mb-1 block">Nature</label>
//                 <select
//                     value={data.nature}
//                     onChange={(e) => setData('nature', e.target.value)}
//                     className="w-full rounded border bg-white p-2 text-gray-900 dark:bg-gray-700 dark:text-white"
//                 >
//                     <option value="none">None</option>
//                     <option value="want">Want</option>
//                     <option value="must">Must</option>
//                     <option value="need">Need</option>
//                 </select>
//                 {errors.nature && <div className="text-sm text-red-500">{errors.nature}</div>}
//             </div>
//             <div className="mb-4">
//                 <label className="mb-1 block">Subcategory Icon</label>
//                 <input
//                     type="text"
//                     value={data.subcat_icon}
//                     onChange={(e) => setData('subcat_icon', e.target.value)}
//                     className="w-full rounded border p-2"
//                 />
//                 {errors.subcat_icon && <div className="text-sm text-red-500">{errors.subcat_icon}</div>}
//             </div>
//             <div className="mb-4">
//                 <label className="mb-1 block">Color</label>
//                 <input type="color" value={data.color} onChange={(e) => setData('color', e.target.value)} className="w-full rounded border p-2" />
//                 {errors.color && <div className="text-sm text-red-500">{errors.color}</div>}
//             </div>
//             <div className="flex justify-end">
//                 <button type="submit" disabled={processing} className="mr-2 rounded bg-blue-500 px-4 py-2 text-white hover:bg-blue-600">
//                     Update
//                 </button>
//                 <button type="button" onClick={onClose} className="rounded bg-gray-500 px-4 py-2 text-white hover:bg-gray-600">
//                     Cancel
//                 </button>
//             </div>
//         </form>
//     );
// };
