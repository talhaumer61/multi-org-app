import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, Link, router } from '@inertiajs/react';
import { PageProps } from '@/types';
import { Button } from '@/Components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { Input } from '@/Components/ui/input';
import { Label } from '@/Components/ui/label';
import { Loader2, User as UserIcon } from 'lucide-react';
import InputError from '@/Components/InputError';
import { Avatar, AvatarFallback, AvatarImage } from '@/Components/ui/avatar';
import { useRef, useState, useEffect } from 'react';
import { usePage } from '@inertiajs/react';

export default function Create({ auth }: PageProps) {
    const { flash } = usePage().props;

    const { data, setData, post, processing, errors, reset } = useForm({
        first_name: '',
        last_name: '',
        email: '',
        phone: '',
        avatar: null as File | null,
    });

    const avatarInputRef = useRef<HTMLInputElement>(null);
    const [avatarPreview, setAvatarPreview] = useState<string | null>(null);

    useEffect(() => {
        if (flash.error && flash.code === 'DUPLICATE_EMAIL' && flash.existing_contact_id) {
            router.get(route('contacts.show', flash.existing_contact_id), {
                preserveState: false,
                preserveScroll: false,
                onSuccess: () => {
                    // This onSuccess is for the *new* page, to ensure the flash message is seen.
                }
            });
        }
    }, [flash]);

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        post(route('contacts.store'), {
            onSuccess: () => {
                // Backend is redirecting to contacts.index.
                // If the issue persists, you could uncomment:
                // router.visit(route('contacts.index'), { preserveState: false });
            },
            onError: (errors) => {
                console.error('Error creating contact:', errors);
            }
        });
    };

    const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setData('avatar', file);
            setAvatarPreview(URL.createObjectURL(file));
        } else {
            setData('avatar', null);
            setAvatarPreview(null);
            if (avatarInputRef.current) {
                avatarInputRef.current.value = '';
            }
        }
    };

    return (
        <AuthenticatedLayout
            user={auth.user}
            header={<h2 className="font-semibold text-xl text-gray-800 leading-tight">Create Contact</h2>}
        >
            <Head title="Create Contact" />

            {/* Ensure there are no extra characters or misplaced tags here */}
            <div className="py-12">
                <div className="max-w-xl mx-auto sm:px-6 lg:px-8">
                    <Card className="bg-white shadow-sm sm:rounded-lg">
                        <CardHeader>
                            <CardTitle>New Contact</CardTitle>
                            <CardDescription>Enter the details for your new contact.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <form onSubmit={submit} className="space-y-4" encType="multipart/form-data">
                                <div className="flex flex-col items-center gap-4">
                                    <Label htmlFor="avatar-upload" className="cursor-pointer">
                                        <Avatar className="h-24 w-24">
                                            {avatarPreview ? (
                                                <AvatarImage src={avatarPreview} alt="Avatar Preview" />
                                            ) : (
                                                <AvatarFallback><UserIcon className="h-10 w-10" /></AvatarFallback>
                                            )}
                                        </Avatar>
                                    </Label>
                                    <Input
                                        id="avatar-upload"
                                        type="file"
                                        name="avatar"
                                        className="hidden"
                                        onChange={handleAvatarChange}
                                        ref={avatarInputRef}
                                        accept="image/*"
                                    />
                                    <InputError message={errors.avatar} className="mt-2" />
                                </div>

                                <div>
                                    <Label htmlFor="first_name">First Name</Label>
                                    <Input
                                        id="first_name"
                                        type="text"
                                        name="first_name"
                                        value={data.first_name}
                                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-300 focus:ring focus:ring-indigo-200 focus:ring-opacity-50"
                                        autoComplete="given-name"
                                        onChange={(e) => setData('first_name', e.target.value)}
                                        required
                                    />
                                    <InputError message={errors.first_name} className="mt-2" />
                                </div>

                                <div>
                                    <Label htmlFor="last_name">Last Name</Label>
                                    <Input
                                        id="last_name"
                                        type="text"
                                        name="last_name"
                                        value={data.last_name}
                                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-300 focus:ring focus:ring-indigo-200 focus:ring-opacity-50"
                                        autoComplete="family-name"
                                        onChange={(e) => setData('last_name', e.target.value)}
                                    />
                                    <InputError message={errors.last_name} className="mt-2" />
                                </div>

                                <div>
                                    <Label htmlFor="email">Email</Label>
                                    <Input
                                        id="email"
                                        type="email"
                                        name="email"
                                        value={data.email}
                                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-300 focus:ring focus:ring-indigo-200 focus:ring-opacity-50"
                                        autoComplete="email"
                                        onChange={(e) => setData('email', e.target.value)}
                                    />
                                    <InputError message={errors.email} className="mt-2" />
                                </div>

                                <div>
                                    <Label htmlFor="phone">Phone</Label>
                                    <Input
                                        id="phone"
                                        type="tel"
                                        name="phone"
                                        value={data.phone}
                                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-300 focus:ring focus:ring-indigo-200 focus:ring-opacity-50"
                                        autoComplete="tel"
                                        onChange={(e) => setData('phone', e.target.value)}
                                    />
                                    <InputError message={errors.phone} className="mt-2" />
                                </div>

                                <div className="flex items-center justify-end gap-4">
                                    <Button type="submit" disabled={processing}>
                                        {processing && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                        Create Contact
                                    </Button>
                                    <Button type="button" variant="outline" asChild>
                                        <Link href={route('contacts.index')}>Cancel</Link>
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
