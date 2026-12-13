<?php

namespace Database\Seeders;

use App\Actions\Categories\CreateDefaultCategories;
use App\Models\User;
use Illuminate\Database\Seeder;

class CategorySeeder extends Seeder
{
    public function run(CreateDefaultCategories $createDefaultCategories): void
    {
        $users = User::all();

        foreach ($users as $user) {
            $createDefaultCategories->handle($user);
        }
    }
}
