<?php

namespace App\Actions\Categories;

use App\Models\User;

class CreateDefaultCategories
{
    public function handle(User $user): void
    {
        $categories = [
            'income' => [
                'Salary',
                'Allowance',
                'Freelance',
                'Business',
                'Investment',
                'Other Income',
            ],
            'expense' => [
                'Food',
                'Transportation',
                'Education',
                'Bills',
                'Shopping',
                'Entertainment',
                'Healthcare',
                'Personal Care',
                'Savings',
                'Other Expenses',
            ],
        ];

        foreach ($categories as $type => $names) {
            foreach ($names as $name) {
                $user->categories()->firstOrCreate([
                    'name' => $name,
                    'type' => $type,
                ]);
            }
        }
    }
}
