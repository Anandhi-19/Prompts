import type { Attachment } from '../types';

export const fileToAttachment = (file: File): Promise<Attachment> => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
            if (typeof reader.result === 'string') {
                resolve({
                    dataUrl: reader.result,
                    name: file.name,
                    type: file.type,
                });
            } else {
                reject(new Error('Failed to read file as a Data URL.'));
            }
        };
        reader.onerror = (error) => reject(error);
        reader.readAsDataURL(file);
    });
};

export const dataUrlToBase64 = (dataUrl: string): string => {
    return dataUrl.split(',')[1];
};
