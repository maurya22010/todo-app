import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Modal } from '../ui/Modal';
import { Input } from '../ui/Input';
import { Select, Textarea } from '../ui/FormFields';
import { Button } from '../ui/Button';
import { todoSchema } from '../../utils/schemas';
import { toDateInputValue } from '../../utils/helpers';

export const TodoModal = ({
  isOpen,
  onClose,
  onSubmit,
  initialData = null,
  loading = false,
  title,
}) => {
  const isEditing = Boolean(initialData);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(todoSchema),
    defaultValues: {
      title: '',
      description: '',
      priority: '',
      status: '',
      dueDate: '',
    },
  });

  useEffect(() => {
    if (!isOpen) return;
    if (initialData) {
      reset({
        title: initialData.title || '',
        description: initialData.description || '',
        priority: initialData.priority || '',
        status: initialData.status || '',
        dueDate: toDateInputValue(initialData.dueDate),
      });
    } else {
      reset({
        title: '',
        description: '',
        priority: '',
        status: '',
        dueDate: '',
      });
    }
  }, [isOpen, initialData, reset]);

  const handleFormSubmit = (values) => {
    onSubmit({
      ...values,
      dueDate: values.dueDate || null,
    });
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={title || (isEditing ? 'Edit Todo' : 'Create New Todo')}
      subtitle={
        isEditing
          ? 'Update the details and progress of this task.'
          : 'Add a new task to stay organized.'
      }
      size="xl"
    >
      <form onSubmit={handleSubmit(handleFormSubmit)} noValidate className="w-full space-y-5">
        <Input
          label="Title *"
          placeholder="e.g. Review quarterly budget report"
          error={errors.title?.message}
          {...register('title')}
        />

        <Textarea
          label="Description *"
          rows={5}
          placeholder="Add helpful notes, details, or reminders..."
          error={errors.description?.message}
          {...register('description')}
        />

        <div className="grid w-full gap-4 sm:grid-cols-3">
          <Select label="Priority *" error={errors.priority?.message} {...register('priority')}>
            <option value="">Select priority</option>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </Select>

          <Select label="Status *" error={errors.status?.message} {...register('status')}>
            <option value="">Select status</option>
            <option value="pending">Pending</option>
            <option value="in-progress">In Progress</option>
            <option value="completed">Completed</option>
          </Select>

          <Input
            label="Due Date *"
            type="date"
            error={errors.dueDate?.message}
            {...register('dueDate')}
          />
        </div>

        <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-4">
          <Button variant="secondary" onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button type="submit" loading={loading}>
            {isEditing ? 'Save Changes' : 'Create Todo'}
          </Button>
        </div>
      </form>
    </Modal>
  );
};
