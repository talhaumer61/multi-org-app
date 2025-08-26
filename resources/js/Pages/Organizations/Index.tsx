import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router } from '@inertiajs/react';
import { PageProps } from '@/types';
import { Organization } from '@/types/models'; // We'll define this type soon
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
import { Pencil, Trash2, ArrowRightLeft, PlusCircle } from 'lucide-react';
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

// Define the type for Organization props if not already defined globally or in types/models.ts
interface OrganizationIndexProps extends PageProps {
    organizations: Organization[];
    currentOrganizationId: number | null;
}

export default function Index({ auth, organizations, currentOrganizationId }: OrganizationIndexProps) {
    const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
    const [organizationToDelete, setOrganizationToDelete] = useState<Organization | null>(null);

    const handleDelete = (organization: Organization) => {
        setOrganizationToDelete(organization);
        setIsDeleteDialogOpen(true);
    };

    const confirmDelete = () => {
        if (organizationToDelete) {
            router.delete(route('organizations.destroy', organizationToDelete.id), {
                onSuccess: () => {
                    setIsDeleteDialogOpen(false);
                    setOrganizationToDelete(null);
                },
                onError: (errors) => {
                    console.error('Error deleting organization:', errors);
                    setIsDeleteDialogOpen(false);
                }
            });
        }
    };

    const handleSwitchOrganization = (organizationId: number) => {
        router.post(route('organizations.switch', organizationId), {}, {
            onSuccess: () => {
                // Optionally, show a success toast
            },
            onError: (errors) => {
                console.error('Error switching organization:', errors);
            }
        });
    };

    return (
        <AuthenticatedLayout
            user={auth.user}
            header={<h2 className="font-semibold text-xl text-gray-800 leading-tight">Organizations</h2>}
        >
            <Head title="Organizations" />

            <div className="py-12">
                <div className="max-w-7xl mx-auto sm:px-6 lg:px-8">
                    <Card className="bg-white shadow-sm sm:rounded-lg">
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <div>
                                <CardTitle className="text-xl font-medium">Your Organizations</CardTitle>
                                <CardDescription>Manage and switch between your organizations.</CardDescription>
                            </div>
                            <Button asChild className="space-x-2">
                                <Link href={route('organizations.create')}>
                                    <PlusCircle className="h-4 w-4" />
                                    <span>New Organization</span>
                                </Link>
                            </Button>
                        </CardHeader>
                        <CardContent>
                            {organizations.length > 0 ? (
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead>Name</TableHead>
                                            <TableHead>Slug</TableHead>
                                            <TableHead>Role</TableHead>
                                            <TableHead className="text-right">Actions</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {organizations.map((org) => (
                                            <TableRow key={org.id} className={currentOrganizationId === org.id ? 'bg-gray-100' : ''}>
                                                <TableCell className="font-medium">
                                                    {org.name} {currentOrganizationId === org.id && <span className="text-xs text-gray-500">(Current)</span>}
                                                </TableCell>
                                                <TableCell>{org.slug}</TableCell>
                                                <TableCell>{org.pivot?.role}</TableCell> {/* Display the role from pivot */}
                                                <TableCell className="text-right flex space-x-2 justify-end">
                                                    {currentOrganizationId !== org.id && (
                                                        <Button
                                                            variant="outline"
                                                            size="sm"
                                                            onClick={() => handleSwitchOrganization(org.id)}
                                                            title="Switch to this organization"
                                                        >
                                                            <ArrowRightLeft className="h-4 w-4" />
                                                        </Button>
                                                    )}
                                                    <Button variant="outline" size="sm" asChild>
                                                        <Link href={route('organizations.edit', org.id)} title="Edit organization">
                                                            <Pencil className="h-4 w-4" />
                                                        </Link>
                                                    </Button>
                                                    <Button
                                                        variant="destructive"
                                                        size="sm"
                                                        onClick={() => handleDelete(org)}
                                                        title="Delete organization"
                                                    >
                                                        <Trash2 className="h-4 w-4" />
                                                    </Button>
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            ) : (
                                <p className="text-center text-gray-500 py-4">You don't belong to any organizations yet. Create one!</p>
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
                            This action cannot be undone. This will permanently delete the organization "<strong>{organizationToDelete?.name}</strong>" and all its associated data.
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
