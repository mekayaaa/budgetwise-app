<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\User;
use Illuminate\Database\Seeder;

class CategorySeeder extends Seeder
{
    public function run(): void
    {
        $users = User::all();

        foreach ($users as $user) {
            $incomeCategories = [
                'Salary',
                'Allowance',
                'Freelance',
                'Business',
                'Investment',
                'Other Income',
            ];

            $expenseCategories = [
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
            ];

            foreach ($incomeCategories as $name) {
                Category::firstOrCreate([
                    'user_id' => $user->id,
                    'name' => $name,
                    'type' => 'income',
                ]);
            }

            foreach ($expenseCategories as $name) {
                Category::firstOrCreate([
                    'user_id' => $user->id,
                    'name' => $name,
                    'type' => 'expense',
                ]);
            }
        }
    }
}
