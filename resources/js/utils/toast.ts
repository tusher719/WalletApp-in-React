import Swal from 'sweetalert2';
import { notifications } from '@mantine/notifications';

export const toastMixin = Swal.mixin({
    toast: true,
    position: 'top-end',
    showConfirmButton: false,
    timer: 3000,
    timerProgressBar: true,
    didOpen: (toast) => {
        toast.addEventListener('mouseenter', Swal.stopTimer);
        toast.addEventListener('mouseleave', Swal.resumeTimer);
    },
});

export const notify = {
    success: (title: string, message?: string) => {
        notifications.show({
            title,
            message: message || '',
            color: 'teal',
            autoClose: 3500,
        });
    },
    error: (title: string, message?: string) => {
        notifications.show({
            title,
            message: message || '',
            color: 'red',
            autoClose: 4000,
        });
    },
    info: (title: string, message?: string) => {
        notifications.show({
            title,
            message: message || '',
            color: 'blue',
            autoClose: 3500,
        });
    },
    warning: (title: string, message?: string) => {
        notifications.show({
            title,
            message: message || '',
            color: 'yellow',
            autoClose: 3500,
        });
    },
};
