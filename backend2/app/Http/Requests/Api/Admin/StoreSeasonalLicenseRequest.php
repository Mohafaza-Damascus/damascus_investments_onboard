<?php

namespace App\Http\Requests\Api\Admin;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Contracts\Validation\Validator;
use Illuminate\Http\Exceptions\HttpResponseException;

class StoreSeasonalLicenseRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'citizen_name' => [
                'required',
                'string',
                'max:150',
            ],

            'national_id' => [
                'required',
                'string',
                'max:20',
            ],

            'type_id' => [
                'required',
                'integer',
                'min:1',
                'exists:types,id',
            ],

            'location_text' => [
                'required',
                'string',
                'max:150',
            ],

            'notes' => [
                'nullable',
                'string',
            ],
        ];
    }

    public function messages(): array
    {
        return [
            'citizen_name.required' => 'اسم المواطن مطلوب.',
            'citizen_name.max' => 'اسم المواطن يجب ألا يتجاوز 150 حرفاً.',

            'national_id.required' => 'الرقم الوطني مطلوب.',
            'national_id.max' => 'الرقم الوطني يجب ألا يتجاوز 20 حرفاً.',

            'type_id.required' => 'نوع الرخصة مطلوب.',
            'type_id.integer' => 'معرّف نوع الرخصة غير صالح.',
            'type_id.exists' => 'نوع الرخصة غير موجود.',

            'location_text.required' => 'وصف الموقع مطلوب.',
            'location_text.max' => 'وصف الموقع يجب ألا يتجاوز 150 حرفاً.',
        ];
    }
    protected function failedValidation(Validator $validator): void
{
    throw new HttpResponseException(
        response()->json([
            'errors' => $validator->errors()->toArray(),
        ], 400)
    );
}
}
