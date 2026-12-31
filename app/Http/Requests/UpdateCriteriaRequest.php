<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateCriteriaRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /** @return array<string, mixed> */
    public function rules(): array
    {
        $criteria = $this->route('criterion');

        return [
            'code' => ['required', 'string', 'max:10', Rule::unique('criteria', 'code')->ignore($criteria)],
            'name' => ['required', 'string', 'max:150'],
            'description' => ['nullable', 'string'],
            'weight' => ['required', 'numeric', 'min:0', 'max:100'],
            'attribute_type' => ['required', Rule::in(['benefit', 'cost'])],
            'measurement_unit' => ['nullable', 'string', 'max:50'],
            'sort_order' => ['nullable', 'integer', 'min:0', 'max:65535'],
            'is_active' => ['sometimes', 'boolean'],
        ];
    }
}
