import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/Components/ui/dropdown-menu';
import { Button } from '@/Components/ui/button';
import { ChevronsUpDown, PlusCircle, Check } from 'lucide-react';
import { Organization } from '@/types/models';
import { router, Link } from '@inertiajs/react';

interface OrganizationSwitcherProps {
    organizations: Organization[];
    currentOrganizationId: number | null;
}

export default function OrganizationSwitcher({ organizations, currentOrganizationId }: OrganizationSwitcherProps) {
    const currentOrg = organizations.find(org => org.id === currentOrganizationId);

    const handleSwitchOrganization = (organizationId: number) => {
        if (organizationId !== currentOrganizationId) {
            router.post(route('organizations.switch', organizationId), {}, {
                onSuccess: () => {
                    // Page will reload, showing the new current organization
                },
                onError: (errors) => {
                    console.error('Error switching organization:', errors);
                }
            });
        }
    };

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button variant="outline" className="w-[180px] justify-between">
                    {currentOrg ? currentOrg.name : 'Select Organization'}
                    <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-[180px]">
                <DropdownMenuLabel>Your Organizations</DropdownMenuLabel>
                <DropdownMenuSeparator />
                {organizations.map((org) => (
                    <DropdownMenuItem
                        key={org.id}
                        onClick={() => handleSwitchOrganization(org.id)}
                        className="cursor-pointer flex items-center justify-between"
                    >
                        {org.name}
                        {currentOrganizationId === org.id && <Check className="ml-auto h-4 w-4" />}
                    </DropdownMenuItem>
                ))}
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                    <Link href={route('organizations.create')} className="flex items-center">
                        <PlusCircle className="mr-2 h-4 w-4" />
                        Create New Organization
                    </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                    <Link href={route('organizations.index')} className="flex items-center">
                        View All Organizations
                    </Link>
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
