import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, Link } from '@inertiajs/react';
import { PageProps } from '@/types';
import { Organization } from '@/types/models'; // We'll define this type soon
import { Button } from '@/Components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { Input } from '@/Components/ui/input';
import { Label } from '@/Components/ui/label';
import { Loader2 } from 'lucide-react';
import InputError from '@/Components/InputError';

interface OrganizationEditProps extends PageProps {
    organization: Organization;
}

export default function Edit({ auth, organization }: OrganizationEditProps) {
    const { data, setData, patch, processing, errors } = useForm({
        name: organization.name,
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        patch(route('organizations.update', organization.id));
    };

    return (
        <AuthenticatedLayout
            user={auth.user}
            header={<h2 className="font-semibold text-xl text-gray-800 leading-tight">Edit Organization</h2>}
        >
            <Head title={`Edit ${organization.name}`} />

            <div className="py-12">
                <div className="max-w-md mx-auto sm:px-6 lg:px-8">
                    <Card className="bg-white shadow-sm sm:rounded-lg">
                        <CardHeader>
                            <CardTitle>Edit Organization</CardTitle>
                            <CardDescription>Update the details for "{organization.name}".</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <form onSubmit={submit} className="space-y-4">
                                <div>
                                    <Label htmlFor="name">Organization Name</Label>
                                    <Input
                                        id="name"
                                        type="text"
                                        name="name"
                                        value={data.name}
                                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-300 focus:ring focus:ring-indigo-200 focus:ring-opacity-50"
                                        autoComplete="organization-name"
                                        onChange={(e) => setData('name', e.target.value)}
                                        required
                                    />
                                    <InputError message={errors.name} className="mt-2" />
                                </div>
                                <div className="flex items-center justify-end gap-4">
                                    <Button type="submit" disabled={processing}>
                                        {processing && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                        Update Organization
                                    </Button>
                                    <Button type="button" variant="outline" asChild>
                                        <Link href={route('organizations.index')}>Cancel</Link>
                                    </Button>
                                </div>
                            </form>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
