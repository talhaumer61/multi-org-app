import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router } from '@inertiajs/react';
import { PageProps } from '@/types';
import { Organization, Contact } from '@/types/models';
import { Button } from '@/Components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/Components/ui/table';
import { Pencil, Trash2, PlusCircle, Search, Copy, User as UserIcon } from 'lucide-react';
import { Input } from '@/Components/ui/input';
import { Pagination, PaginationContent, PaginationItem, PaginationLink, PaginationNext, PaginationPrevious } from '@/Components/ui/pagination';
import { useState, useEffect } from 'react';
import { Avatar, AvatarFallback, AvatarImage } from '@/Components/ui/avatar';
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

interface ContactIndexProps extends PageProps {
    contacts: {
        data: Contact[];
        links: { url: string | null; label: string; active: boolean }[];
        current_page: number;
        last_page: number;
        from: number | null;
        to: number | null;
        total: number;
    };
    search: string;
    currentOrganization: Organization;
}

export default function Index({ auth, contacts, search, currentOrganization, flash }: ContactIndexProps) {
    const [searchTerm, setSearchTerm] = useState(search || '');
    const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
    const [contactToDelete, setContactToDelete] = useState<Contact | null>(null);

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        router.get(route('contacts.index'), { search: searchTerm }, {
            preserveState: true,
            replace: true,
        });
    };

    const handleDelete = (contact: Contact) => {
        setContactToDelete(contact);
        setIsDeleteDialogOpen(true);
    };

    const confirmDelete = () => {
        if (contactToDelete) {
            router.delete(route('contacts.destroy', contactToDelete.id), {
                onSuccess: () => {
                    setIsDeleteDialogOpen(false);
                    setContactToDelete(null);
                },
                onError: (errors) => {
                    console.error('Error deleting contact:', errors);
                    setIsDeleteDialogOpen(false);
                }
            });
        }
    };

    const handleDuplicate = (contact: Contact) => {
        router.post(route('contacts.duplicate', contact.id), {}, {
            onSuccess: () => {
                // Redirect will be handled by the backend to contacts.show of the new contact
            },
            onError: (errors) => {
                console.error('Error duplicating contact:', errors);
            }
        });
    };

    return (
        <AuthenticatedLayout
            user={auth.user}
            header={<h2 className="font-semibold text-xl text-gray-800 leading-tight">Contacts ({currentOrganization?.name})</h2>}
        >
            <Head title="Contacts" />

            <div className="py-12">
                <div className="max-w-7xl mx-auto sm:px-6 lg:px-8">
                    <Card className="bg-white shadow-sm sm:rounded-lg">
                        <CardHeader className="flex flex-col md:flex-row items-start md:items-center justify-between space-y-2 md:space-y-0 pb-2">
                            <div className="w-full md:w-auto">
                                <CardTitle className="text-xl font-medium">Your Contacts</CardTitle>
                                <CardDescription>Manage your contacts for {currentOrganization?.name}.</CardDescription>
                            </div>
                            <div className="flex flex-col md:flex-row space-y-2 md:space-x-4 md:space-y-0 w-full md:w-auto">
                                <form onSubmit={handleSearch} className="flex space-x-2 w-full">
                                    <Input
                                        type="text"
                                        placeholder="Search by name or email..."
                                        value={searchTerm}
                                        onChange={(e) => setSearchTerm(e.target.value)}
                                        className="flex-grow md:flex-grow-0"
                                    />
                                    <Button type="submit" variant="secondary" size="icon">
                                        <Search className="h-4 w-4" />
                                    </Button>
                                </form>
                                {auth.user.can_create_contacts && ( // Assuming a can_create_contacts prop on user
                                    <Button asChild className="space-x-2 w-full md:w-auto">
                                        <Link href={route('contacts.create')}>
                                            <PlusCircle className="h-4 w-4" />
                                            <span>New Contact</span>
                                        </Link>
                                    </Button>
                                )}
                            </div>
                        </CardHeader>
                        <CardContent>
                            {flash.success && (
                                <div className="mb-4 font-medium text-sm text-green-600 bg-green-50 p-3 rounded-md">
                                    {flash.success}
                                </div>
                            )}
                            {flash.error && flash.code === 'DUPLICATE_EMAIL' && (
                                <div className="mb-4 font-medium text-sm text-red-600 bg-red-50 p-3 rounded-md">
                                    Duplicate detected. No new contact was created. <Link href={route('contacts.show', flash.existing_contact_id)} className="text-blue-600 hover:underline">View existing contact.</Link>
                                </div>
                            )}
                            {contacts.data.length > 0 ? (
                                <>
                                    <Table>
                                        <TableHeader>
                                            <TableRow>
                                                <TableHead>Avatar</TableHead>
                                                <TableHead>Name</TableHead>
                                                <TableHead>Email</TableHead>
                                                <TableHead>Phone</TableHead>
                                                <TableHead className="text-right">Actions</TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {contacts.data.map((contact) => (
                                                <TableRow key={contact.id}>
                                                    <TableCell>
                                                        <Avatar>
                                                            {contact.avatar_path ? (
                                                                <AvatarImage src={`/storage/${contact.avatar_path}`} alt={`${contact.first_name} avatar`} />
                                                            ) : (
                                                                <AvatarFallback><UserIcon className="h-5 w-5" /></AvatarFallback>
                                                            )}
                                                        </Avatar>
                                                    </TableCell>
                                                    <TableCell className="font-medium">
                                                        <Link href={route('contacts.show', contact.id)} className="text-blue-600 hover:underline">
                                                            {contact.first_name} {contact.last_name}
                                                        </Link>
                                                    </TableCell>
                                                    <TableCell>{contact.email || '-'}</TableCell>
                                                    <TableCell>{contact.phone || '-'}</TableCell>
                                                    <TableCell className="text-right flex space-x-2 justify-end">
                                                        {auth.user.can_edit_contacts && ( // Assuming can_edit_contacts
                                                            <Button variant="outline" size="sm" asChild title="Edit contact">
                                                                <Link href={route('contacts.edit', contact.id)}>
                                                                    <Pencil className="h-4 w-4" />
                                                                </Link>
                                                            </Button>
                                                        )}
                                                        {auth.user.can_duplicate_contacts && ( // Assuming can_duplicate_contacts
                                                            <Button variant="outline" size="sm" onClick={() => handleDuplicate(contact)} title="Duplicate contact">
                                                                <Copy className="h-4 w-4" />
                                                            </Button>
                                                        )}
                                                        {auth.user.can_delete_contacts && ( // Assuming can_delete_contacts
                                                            <Button variant="destructive" size="sm" onClick={() => handleDelete(contact)} title="Delete contact">
                                                                <Trash2 className="h-4 w-4" />
                                                            </Button>
                                                        )}
                                                    </TableCell>
                                                </TableRow>
                                            ))}
                                        </TableBody>
                                    </Table>

                                    {/* Pagination */}
                                    {contacts.links.length > 3 && ( // Only show pagination if more than "previous", "1", "next"
                                        <div className="mt-4 flex justify-center">
                                            <Pagination>
                                                <PaginationContent>
                                                    {contacts.links.map((link, index) => (
                                                        <PaginationItem key={index}>
                                                            {link.url ? (
                                                                <PaginationLink
                                                                    href={link.url}
                                                                    className={link.active ? 'bg-gray-200' : ''}
                                                                    dangerouslySetInnerHTML={{ __html: link.label }}
                                                                />
                                                            ) : (
                                                                <span className="px-4 py-2 text-sm text-gray-500" dangerouslySetInnerHTML={{ __html: link.label }} />
                                                            )}
                                                        </PaginationItem>
                                                    ))}
                                                </PaginationContent>
                                            </Pagination>
                                        </div>
                                    )}
                                </>
                            ) : (
                                <p className="text-center text-gray-500 py-4">No contacts found for this organization. <Link href={route('contacts.create')} className="text-blue-600 hover:underline">Create one!</Link></p>
                            )}
                        </CardContent>
                    </Card>
                </div>
            </div>

            {/* Delete Confirmation Dialog */}
            <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                        <AlertDialogDescription>
                            This action cannot be undone. This will permanently delete the contact "<strong>{contactToDelete?.first_name} {contactToDelete?.last_name}</strong>".
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={confirmDelete} className="bg-red-600 hover:bg-red-700">
                            Delete
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </AuthenticatedLayout>
    );
}
