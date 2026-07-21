'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { Facebook, Linkedin, LoaderIcon, Twitter } from 'lucide-react';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { z } from 'zod';

import { Button } from '@/components/ui/button';
import {
    Field,
    FieldError,
    FieldGroup,
    FieldLabel,
} from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';

const contactFormSchema = z.object({
    fullName: z.string().min(1, 'Full name is required'),
    email: z
        .string()
        .min(1, 'Email is required')
        .email('Please enter a valid email'),
    company: z.string().optional(),
    employees: z.string().optional(),
    message: z.string().min(1, 'Message is required'),
});

type ContactFormData = z.infer<typeof contactFormSchema>;

interface Contact11Props {
    className?: string;
    onSubmit?: (data: ContactFormData) => Promise<void>;
}

const Contact11 = ({ className, onSubmit }: Contact11Props) => {
    const [isSubmitted, setIsSubmitted] = useState(false);
    const [showSuccess, setShowSuccess] = useState(false);

    const form = useForm<ContactFormData>({
        resolver: zodResolver(contactFormSchema),
        mode: 'onSubmit',
        reValidateMode: 'onSubmit',
        defaultValues: {
            fullName: '',
            email: '',
            company: '',
            employees: '',
            message: '',
        },
    });

    const handleFormSubmit = async (data: ContactFormData) => {
        try {
            if (onSubmit) {
                await onSubmit(data);
            } else {
                console.log('Form submitted:', data);
                await new Promise((resolve) => setTimeout(resolve, 1000));
            }
            setIsSubmitted(true);
            setShowSuccess(true);
            form.reset();
            setTimeout(() => setShowSuccess(false), 4500);
            setTimeout(() => setIsSubmitted(false), 5000);
        } catch {
            form.setError('root', {
                message: 'Something went wrong. Please try again.',
            });
        }
    };

    return (
        <section className={cn('py-32', className)}>
            <div className="container max-w-4xl">
                <h1 className="text-center text-4xl font-semibold tracking-tight sm:text-5xl">
                    Contact us
                </h1>
                <p className="mt-4 text-center text-muted-foreground">
                    Hopefully this form gets through our spam filters.
                </p>

                <div className="mt-8 flex gap-10 max-md:flex-col md:mt-12 md:divide-x">
                    <div className="space-y-10 pr-10 md:gap-20">
                        <div>
                            <h2 className="text-lg font-semibold">
                                Corporate office
                            </h2>
                            <p className="mt-3 font-medium tracking-tight text-muted-foreground">
                                1 Carlsberg Close
                                <br />
                                1260 Hillview, Australia
                            </p>
                        </div>

                        <div>
                            <h2 className="text-lg font-semibold">Email us</h2>
                            <div className="mt-3 space-y-2">
                                <div>
                                    <p className="text-primary">Careers</p>
                                    <a
                                        href="#"
                                        className="mt-3 tracking-tight text-muted-foreground"
                                    >
                                        careers@example.com
                                    </a>
                                </div>
                                <div>
                                    <p className="text-primary">Press</p>
                                    <a
                                        href="#"
                                        className="mt-3 tracking-tight text-muted-foreground"
                                    >
                                        press@example.com
                                    </a>
                                </div>
                            </div>
                        </div>

                        <div>
                            <h2 className="text-lg font-semibold">Follow us</h2>
                            <div className="mt-3 flex gap-6">
                                <a
                                    href="#"
                                    className="text-muted-foreground hover:text-foreground"
                                >
                                    <Facebook className="size-6" />
                                </a>
                                <a
                                    href="#"
                                    className="text-muted-foreground hover:text-foreground"
                                >
                                    <Twitter className="size-6" />
                                </a>
                                <a
                                    href="#"
                                    className="text-muted-foreground hover:text-foreground"
                                >
                                    <Linkedin className="size-6" />
                                </a>
                            </div>
                        </div>
                    </div>

                    <div className="flex-1 md:pl-10">
                        <h2 className="text-lg font-semibold">Inquiries</h2>

                        {isSubmitted && (
                            <div
                                className={cn(
                                    'mt-5 rounded-lg border border-green-500/20 bg-green-500/10 p-4 text-center transition-opacity duration-500',
                                    showSuccess ? 'opacity-100' : 'opacity-0',
                                )}
                            >
                                <p className="text-sm font-medium text-green-600 dark:text-green-400">
                                    Thank you! We'll be in touch soon.
                                </p>
                            </div>
                        )}

                        <form
                            onSubmit={form.handleSubmit(handleFormSubmit)}
                            className="mt-5"
                        >
                            <FieldGroup>
                                <Controller
                                    control={form.control}
                                    name="fullName"
                                    render={({ field, fieldState }) => (
                                        <Field
                                            data-invalid={fieldState.invalid}
                                        >
                                            <FieldLabel htmlFor={field.name}>
                                                Full name{' '}
                                                <span className="text-destructive">
                                                    *
                                                </span>
                                            </FieldLabel>
                                            <Input
                                                {...field}
                                                id={field.name}
                                                aria-invalid={
                                                    fieldState.invalid
                                                }
                                                placeholder="First and last name"
                                            />
                                            {fieldState.invalid && (
                                                <FieldError
                                                    errors={[fieldState.error]}
                                                />
                                            )}
                                        </Field>
                                    )}
                                />

                                <Controller
                                    control={form.control}
                                    name="email"
                                    render={({ field, fieldState }) => (
                                        <Field
                                            data-invalid={fieldState.invalid}
                                        >
                                            <FieldLabel htmlFor={field.name}>
                                                Work email address{' '}
                                                <span className="text-destructive">
                                                    *
                                                </span>
                                            </FieldLabel>
                                            <Input
                                                {...field}
                                                id={field.name}
                                                type="email"
                                                aria-invalid={
                                                    fieldState.invalid
                                                }
                                                placeholder="me@company.com"
                                            />
                                            {fieldState.invalid && (
                                                <FieldError
                                                    errors={[fieldState.error]}
                                                />
                                            )}
                                        </Field>
                                    )}
                                />

                                <Controller
                                    control={form.control}
                                    name="company"
                                    render={({ field }) => (
                                        <Field>
                                            <FieldLabel htmlFor={field.name}>
                                                Company name
                                            </FieldLabel>
                                            <Input
                                                {...field}
                                                id={field.name}
                                                placeholder="Company name"
                                            />
                                        </Field>
                                    )}
                                />

                                <Controller
                                    control={form.control}
                                    name="employees"
                                    render={({ field }) => (
                                        <Field>
                                            <FieldLabel htmlFor={field.name}>
                                                Number of employees
                                            </FieldLabel>
                                            <Input
                                                {...field}
                                                id={field.name}
                                                placeholder="e.g. 10-50"
                                            />
                                        </Field>
                                    )}
                                />

                                <Controller
                                    control={form.control}
                                    name="message"
                                    render={({ field, fieldState }) => (
                                        <Field
                                            data-invalid={fieldState.invalid}
                                        >
                                            <FieldLabel htmlFor={field.name}>
                                                Your message{' '}
                                                <span className="text-destructive">
                                                    *
                                                </span>
                                            </FieldLabel>
                                            <Textarea
                                                {...field}
                                                id={field.name}
                                                aria-invalid={
                                                    fieldState.invalid
                                                }
                                                placeholder="Write your message"
                                                className="min-h-[120px] resize-none"
                                            />
                                            {fieldState.invalid && (
                                                <FieldError
                                                    errors={[fieldState.error]}
                                                />
                                            )}
                                        </Field>
                                    )}
                                />

                                {form.formState.errors.root && (
                                    <p className="text-sm text-destructive">
                                        {form.formState.errors.root.message}
                                    </p>
                                )}

                                <div className="flex justify-end">
                                    <Button
                                        type="submit"
                                        size="lg"
                                        disabled={form.formState.isSubmitting}
                                    >
                                        {form.formState.isSubmitting ? (
                                            <>
                                                <LoaderIcon className="mr-2 size-4 animate-spin" />
                                                Submitting...
                                            </>
                                        ) : (
                                            'Submit'
                                        )}
                                    </Button>
                                </div>
                            </FieldGroup>
                        </form>
                    </div>
                </div>
            </div>
        </section>
    );
};

export { Contact11 };
