import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, Link, router } from '@inertiajs/react';
import { PageProps } from '@/types';
import { Contact, ContactNote } from '@/types/models';
import { Button } from '@/Components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { Label } from '@/Components/ui/label';
import { Textarea } from '@/Components/ui/textarea';
import { Loader2 } from 'lucide-react';
import InputError from '@/Components/InputError';

interface EditNoteProps extends PageProps {
    contact: Contact;
    note: ContactNote;
}

export default function Edit({ auth, contact, note }: EditNoteProps) {
    const { data, setData, put, processing, errors } = useForm({
        body: note.body,
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        put(route('contacts.notes.update', { contact: contact.id, note: note.id }), {
            onSuccess: () => {
                // Backend is redirecting to contacts.show.
                // If the issue persists, you could uncomment:
                // router.visit(route('contacts.show', contact.id), { preserveState: false });
            },
            onError: (errors) => {
                console.error('Error updating note:', errors);
            }
        });
    };

    return (
        <AuthenticatedLayout
            user={auth.user}
            // Ensure this line is perfectly clean without any extra characters or malformed expressions
            header={<h2 className="font-semibold text-xl text-gray-800 leading-tight">Edit Note for {contact.first_name} {contact.last_name}</h2>}
        >
            {/* Ensure this line is also perfectly clean */}
            <Head title={`Edit Note for ${contact.first_name} ${contact.last_name}`} />

            <div className="py-12">
                <div className="max-w-md mx-auto sm:px-6 lg:px-8">
                    <Card className="bg-white shadow-sm sm:rounded-lg">
                        <CardHeader>
                            <CardTitle>Edit Note</CardTitle>
                            <CardDescription>Update your note for {contact.first_name} {contact.last_name}.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <form onSubmit={submit} className="space-y-4">
                                <div>
                                    <Label htmlFor="body">Note Content</Label>
                                    <Textarea
                                        id="body"
                                        name="body"
                                        value={data.body}
                                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-300 focus:ring focus:ring-indigo-200 focus:ring-opacity-50"
                                        onChange={(e) => setData('body', e.target.value)}
                                        required
                                        rows={5}
                                    />
                                    <InputError message={errors.body} className="mt-2" />
                                </div>
                                <div className="flex items-center justify-end gap-4">
                                    <Button type="submit" disabled={processing}>
                                        {processing && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                        Update Note
                                    </Button>
                                    <Button type="button" variant="outline" asChild>
                                        <Link href={route('contacts.show', contact.id)}>Cancel</Link>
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
