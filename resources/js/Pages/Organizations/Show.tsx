import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link } from '@inertiajs/react';
import { PageProps } from '@/types';
import { Organization, User } from '@/types/models'; // Define these types
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { Badge } from '@/Components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/Components/ui/table';
import { Button } from '@/Components/ui/button';
import { ArrowLeft } from 'lucide-react';

// Define the type for Organization props if not already defined globally or in types/models.ts
interface OrganizationShowProps extends PageProps {
    organization: Organization & {
        members: (User & { pivot: { role: string } })[]; // Include pivot role for members
    };
}

export default function Show({ auth, organization }: OrganizationShowProps) {
    return (
        <AuthenticatedLayout
            user={auth.user}
            header={<h2 className="font-semibold text-xl text-gray-800 leading-tight">Organization Details</h2>}
        >
            <Head title={organization.name} />

            <div className="py-12">
                <div className="max-w-7xl mx-auto sm:px-6 lg:px-8">
                    <Card className="bg-white shadow-sm sm:rounded-lg">
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <div>
                                <CardTitle className="text-xl font-medium">{organization.name}</CardTitle>
                                <CardDescription>Slug: {organization.slug}</CardDescription>
                            </div>
                            <Button variant="outline" size="sm" asChild>
                                <Link href={route('organizations.index')} className="flex items-center space-x-2">
                                    <ArrowLeft className="h-4 w-4" />
                                    <span>Back to Organizations</span>
                                </Link>
                            </Button>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            <section>
                                <h3 className="text-lg font-semibold mb-2">Members</h3>
                                {organization.members.length > 0 ? (
                                    <Table>
                                        <TableHeader>
                                            <TableRow>
                                                <TableHead>Name</TableHead>
                                                <TableHead>Email</TableHead>
                                                <TableHead>Role</TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {organization.members.map((member) => (
                                                <TableRow key={member.id}>
                                                    <TableCell className="font-medium">{member.name}</TableCell>
                                                    <TableCell>{member.email}</TableCell>
                                                    <TableCell>
                                                        <Badge variant={member.pivot.role === 'Admin' ? 'default' : 'secondary'}>
                                                            {member.pivot.role}
                                                        </Badge>
                                                    </TableCell>
                                                </TableRow>
                                            ))}
                                        </TableBody>
                                    </Table>
                                ) : (
                                    <p className="text-gray-500">No members found for this organization.</p>
                                )}
                            </section>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
