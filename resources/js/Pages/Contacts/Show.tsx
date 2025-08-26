import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router, useForm } from '@inertiajs/react';
import { PageProps } from '@/types';
import { Contact, ContactNote, ContactMeta } from '@/types/models';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { Button } from '@/Components/ui/button';
import { ArrowLeft, Pencil, Trash2, User as UserIcon, Copy, PlusCircle, Save, XCircle } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/Components/ui/avatar';
import { Separator } from '@/Components/ui/separator';
import { Badge } from '@/Components/ui/badge';
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from '@/Components/ui/alert-dialog';
import { useState } from 'react';
import { format } from 'date-fns';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/Components/ui/dialog';
import { Label } from '@/Components/ui/label';
import { Input } from '@/Components/ui/input';
import InputError from '@/Components/InputError';

interface ContactShowProps extends PageProps {
    contact: Contact & {
        notes: ContactNote[];
        meta: ContactMeta[];
        creator: { name: string };
        updater: { name: string };
    };
    canManageNotes: boolean;
    canManageCustomFields: boolean;
}

export default function Show({ auth, contact, flash, canManageNotes, canManageCustomFields }: ContactShowProps) {
    const [isDeleteNoteDialogOpen, setIsDeleteNoteDialogOpen] = useState(false);
    const [noteToDelete, setNoteToDelete] = useState<ContactNote | null>(null);

    const [isDeleteMetaDialogOpen, setIsDeleteMetaDialogOpen] = useState(false);
    const [metaToDelete, setMetaToDelete] = useState<ContactMeta | null>(null);

    const { data: metaFormData, setData: setMetaFormData, post: postMeta, processing: processingMeta, errors: metaFormErrors, reset: resetMetaForm } = useForm({
        key: '',
        value: '',
    });

    const handleDeleteContact = () => {
        // This action redirects to contacts.index, so Inertia should handle it automatically.
        // No onSuccess needed here unless specific client-side pre-redirect logic is required.
        router.delete(route('contacts.destroy', contact.id), {
            onError: (errors) => {
                console.error('Error deleting contact:', errors);
            }
        });
    };

    const handleDuplicateContact = () => {
        // This action redirects to the new contact's show page, so Inertia should handle it.
        router.post(route('contacts.duplicate', contact.id), {}, {
            onError: (errors) => {
                console.error('Error duplicating contact:', errors);
            }
        });
    };

    // --- Note Management Functions ---

    const handleAddNote = () => {
        router.visit(route('contacts.notes.create', contact.id));
    };

    const handleEditNote = (note: ContactNote) => {
        router.visit(route('contacts.notes.edit', { contact: contact.id, note: note.id }));
    };

    const handleDeleteNote = (note: ContactNote) => {
        setNoteToDelete(note);
        setIsDeleteNoteDialogOpen(true);
    };

    const confirmDeleteNote = () => {
        if (noteToDelete) {
            router.delete(route('contacts.notes.destroy', { contact: contact.id, note: noteToDelete.id }), {
                onSuccess: () => {
                    // After deleting a note, reload the 'contact' props to update the notes list on THIS page.
                    router.reload({ only: ['contact'] });
                    setIsDeleteNoteDialogOpen(false); // Close dialog
                    setNoteToDelete(null);
                },
                onError: (errors) => {
                    console.error('Error deleting note:', errors);
                    setIsDeleteNoteDialogOpen(false); // Close dialog even on error
                }
            });
        }
    };

    // --- Custom Field Management Functions ---

    const handleAddMetaField = (e: React.FormEvent) => {
        e.preventDefault();
        postMeta(route('contacts.meta.store', contact.id), {
            onSuccess: () => {
                resetMetaForm();
                // Programmatically click the cancel/close button of the dialog
                document.getElementById('add-custom-field-close-button')?.click();
                // After adding a meta field, reload the 'contact' props to update the meta list on THIS page.
                router.reload({ only: ['contact'] });
            },
            onError: (errors) => {
                console.error('Error adding custom field:', errors);
            }
        });
    };

    const handleDeleteMetaField = (meta: ContactMeta) => {
        setMetaToDelete(meta);
        setIsDeleteMetaDialogOpen(true);
    };

    const confirmDeleteMetaField = () => {
        if (metaToDelete) {
            router.delete(route('contacts.meta.destroy', { contact: contact.id, meta: metaToDelete.id }), {
                onSuccess: () => {
                    // After deleting a meta field, reload the 'contact' props to update the meta list on THIS page.
                    router.reload({ only: ['contact'] });
                    setIsDeleteMetaDialogOpen(false); // Close dialog
                    setMetaToDelete(null);
                },
                onError: (errors) => {
                    console.error('Error deleting custom field:', errors);
                    setIsDeleteMetaDialogOpen(false); // Close dialog even on error
                }
            });
        }
    };

    return (
        <AuthenticatedLayout
            user={auth.user}
            header={<h2 className="font-semibold text-xl text-gray-800 leading-tight">Contact Details</h2>}
        >
            <Head title={`${contact.first_name} ${contact.last_name}`} />

            <div className="py-12">
                <div className="max-w-7xl mx-auto sm:px-6 lg:px-8">
                    {flash.success && (
                        <div className="mb-4 font-medium text-sm text-green-600 bg-green-50 p-3 rounded-md">
                            {flash.success}
                        </div>
                    )}
                    {flash.error && (
                        <div className="mb-4 font-medium text-sm text-red-600 bg-red-50 p-3 rounded-md">
                            {flash.error}
                        </div>
                    )}
                    <Card className="bg-white shadow-sm sm:rounded-lg">
                        <CardHeader className="flex flex-col md:flex-row items-start md:items-center justify-between space-y-2 md:space-y-0 pb-2">
                            <div className="flex items-center space-x-4">
                                <Avatar className="h-16 w-16">
                                    {contact.avatar_path ? (
                                        <AvatarImage src={`/storage/${contact.avatar_path}`} alt={`${contact.first_name} avatar`} />
                                    ) : (
                                        <AvatarFallback><UserIcon className="h-8 w-8" /></AvatarFallback>
                                    )}
                                </Avatar>
                                <div>
                                    <CardTitle className="text-2xl font-bold">{contact.first_name} {contact.last_name}</CardTitle>
                                    <CardDescription>
                                        Created by {contact.creator?.name} on {format(new Date(contact.created_at), 'MMM dd, yyyy')}
                                    </CardDescription>
                                </div>
                            </div>
                            <div className="flex space-x-2">
                                {auth.user.can_edit_contacts && (
                                    <Button variant="outline" asChild title="Edit Contact">
                                        <Link href={route('contacts.edit', contact.id)}>
                                            <Pencil className="h-4 w-4 mr-2" /> Edit
                                        </Link>
                                    </Button>
                                )}
                                {auth.user.can_duplicate_contacts && (
                                    <Button variant="outline" onClick={handleDuplicateContact} title="Duplicate Contact">
                                        <Copy className="h-4 w-4 mr-2" /> Duplicate
                                    </Button>
                                )}
                                {auth.user.can_delete_contacts && (
                                    <Button variant="destructive" onClick={handleDeleteContact} title="Delete Contact">
                                        <Trash2 className="h-4 w-4 mr-2" /> Delete
                                    </Button>
                                )}
                                <Button variant="outline" asChild>
                                    <Link href={route('contacts.index')} className="flex items-center">
                                        <ArrowLeft className="h-4 w-4 mr-2" /> Back
                                    </Link>
                                </Button>
                            </div>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            <section>
                                <h3 className="text-lg font-semibold mb-2">Contact Information</h3>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <p className="text-gray-500">Email:</p>
                                        <p className="font-medium">{contact.email || 'N/A'}</p>
                                    </div>
                                    <div>
                                        <p className="text-gray-500">Phone:</p>
                                        <p className="font-medium">{contact.phone || 'N/A'}</p>
                                    </div>
                                </div>
                            </section>

                            <Separator />

                            <section>
                                <div className="flex items-center justify-between mb-2">
                                    <h3 className="text-lg font-semibold">Notes</h3>
                                    {canManageNotes && (
                                        <Button size="sm" onClick={handleAddNote}>
                                            <PlusCircle className="h-4 w-4 mr-2" /> Add Note
                                        </Button>
                                    )}
                                </div>
                                {contact.notes && contact.notes.length > 0 ? (
                                    <div className="space-y-4">
                                        {contact.notes.map((note) => (
                                            <Card key={note.id} className="p-3">
                                                <div className="flex items-start justify-between">
                                                    <div>
                                                        <p className="text-sm">{note.body}</p>
                                                        <p className="text-xs text-gray-500 mt-1">
                                                            By {note.user?.name} on {format(new Date(note.created_at), 'MMM dd, yyyy HH:mm')}
                                                        </p>
                                                    </div>
                                                    <div className="flex space-x-1">
                                                        {((auth.user.id === note.user_id && auth.user.can_edit_own_notes) || auth.user.can_edit_all_notes) && (
                                                            <Button variant="ghost" size="icon" onClick={() => handleEditNote(note)} title="Edit note">
                                                                <Pencil className="h-4 w-4" />
                                                            </Button>
                                                        )}
                                                        {((auth.user.id === note.user_id && auth.user.can_delete_own_notes) || auth.user.can_delete_all_notes) && (
                                                            <Button variant="ghost" size="icon" onClick={() => handleDeleteNote(note)} title="Delete note">
                                                                <Trash2 className="h-4 w-4" />
                                                            </Button>
                                                        )}
                                                    </div>
                                                </div>
                                            </Card>
                                        ))}
                                    </div>
                                ) : (
                                    <p className="text-gray-500">No notes yet. Be the first to add one!</p>
                                )}
                            </section>

                            <Separator />

                            <section>
                                <div className="flex items-center justify-between mb-2">
                                    <h3 className="text-lg font-semibold">Custom Fields</h3>
                                    {canManageCustomFields && contact.meta.length < 5 && (
                                        <Dialog>
                                            <DialogTrigger asChild>
                                                <Button size="sm">
                                                    <PlusCircle className="h-4 w-4 mr-2" /> Add Field
                                                </Button>
                                            </DialogTrigger>
                                            <DialogContent className="sm:max-w-[425px]">
                                                <DialogHeader>
                                                    <DialogTitle>Add Custom Field</DialogTitle>
                                                    <DialogDescription>
                                                        Add a new key-value pair for this contact.
                                                    </DialogDescription>
                                                </DialogHeader>
                                                <form onSubmit={handleAddMetaField} className="grid gap-4 py-4">
                                                    <div className="grid grid-cols-4 items-center gap-4">
                                                        <Label htmlFor="key" className="text-right">Key</Label>
                                                        <Input
                                                            id="key"
                                                            value={metaFormData.key}
                                                            onChange={(e) => setMetaFormData('key', e.target.value)}
                                                            className="col-span-3"
                                                            required
                                                        />
                                                        <InputError message={metaFormErrors.key} className="col-span-4 col-start-2 -mt-2" />
                                                    </div>
                                                    <div className="grid grid-cols-4 items-center gap-4">
                                                        <Label htmlFor="value" className="text-right">Value</Label>
                                                        <Input
                                                            id="value"
                                                            value={metaFormData.value}
                                                            onChange={(e) => setMetaFormData('value', e.target.value)}
                                                            className="col-span-3"
                                                        />
                                                        <InputError message={metaFormErrors.value} className="col-span-4 col-start-2 -mt-2" />
                                                    </div>
                                                    <DialogFooter>
                                                        <Button type="button" variant="outline" id="add-custom-field-close-button">Cancel</Button>
                                                        <Button type="submit" disabled={processingMeta}>
                                                            {processingMeta && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                                            <Save className="h-4 w-4 mr-2" /> Save Field
                                                        </Button>
                                                    </DialogFooter>
                                                </form>
                                            </DialogContent>
                                        </Dialog>
                                    )}
                                    {canManageCustomFields && contact.meta.length >= 5 && (
                                        <Badge variant="secondary" className="bg-gray-200 text-gray-700">Max 5 Custom Fields</Badge>
                                    )}
                                </div>
                                {contact.meta && contact.meta.length > 0 ? (
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        {contact.meta.map((field) => (
                                            <Card key={field.id} className="p-3 flex items-center justify-between">
                                                <div>
                                                    <p className="text-gray-500 text-sm">{field.key}:</p>
                                                    <p className="font-medium">{field.value || 'N/A'}</p>
                                                </div>
                                                {canManageCustomFields && (
                                                    <Button variant="ghost" size="icon" onClick={() => handleDeleteMetaField(field)} title="Delete custom field">
                                                        <XCircle className="h-4 w-4 text-red-600" />
                                                    </Button>
                                                )}
                                            </Card>
                                        ))}
                                    </div>
                                ) : (
                                    <p className="text-gray-500">No custom fields added yet.</p>
                                )}
                            </section>
                        </CardContent>
                    </Card>
                </div>
            </div>

            <AlertDialog open={isDeleteNoteDialogOpen} onOpenChange={setIsDeleteNoteDialogOpen}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                        <AlertDialogDescription>
                            This action cannot be undone. This will permanently delete this note.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={confirmDeleteNote} className="bg-red-600 hover:bg-red-700">
                            Delete
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>

            <AlertDialog open={isDeleteMetaDialogOpen} onOpenChange={setIsDeleteMetaDialogOpen}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                        <AlertDialogDescription>
                            This action cannot be undone. This will permanently delete the custom field "<strong>{metaToDelete?.key}</strong>".
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={confirmDeleteMetaField} className="bg-red-600 hover:bg-red-700">
                            Delete
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </AuthenticatedLayout>
    );
}
