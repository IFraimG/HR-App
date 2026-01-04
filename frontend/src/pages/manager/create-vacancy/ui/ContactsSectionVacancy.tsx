import { useCreateVacancyStore } from "@entities/vacancy/model/store/useCreateVacancyStore";
import { Input } from "@shared/ui/Input";


export const ContactsSectionVacancy = () => {
  const formData = useCreateVacancyStore((state) => state.formData)
  const setFormData = useCreateVacancyStore((state) => state.setFormData)

  const errors = useCreateVacancyStore((state) => state.errors)


  return (
    <div className="space-y-6">
      <Input
        label="Менеджер вакансии"
        placeholder="Введите имя менеджера"
        value={formData.contacts.managerName}
        onChange={(event) => {
            const result = {
                ...formData,
                contacts: { ...formData.contacts, managerName: event.target.value },
              }
          setFormData(result)
        }
        }
        error={errors['contacts.managerId']}
      />
      <Input
        label="Email"
        placeholder="name@company.ru"
        value={formData.contacts.email}
        onChange={(event) => {
            const result = {
                ...formData,
                contacts: { ...formData.contacts, email: event.target.value },
              }
          setFormData(result)
        }
    }
        error={errors['contacts.email']}
      />
      <div>
        <Input
          label="Телефон"
          placeholder="+7 (999) 999-99-99"
          value={formData.contacts.phone}
          onChange={(event) => {
            const result = {
                ...formData,
                contacts: { ...formData.contacts, phone: event.target.value },
              }
            setFormData(result)
          }
        }
          error={errors['contacts.phone']}
        />
        <p className="mt-2 text-sm text-gray-500">
          Мы еще не добавили виртуальный call-трекинг. Соискатели увидят настоящий номер.
        </p>
      </div>
    </div>
  );
}