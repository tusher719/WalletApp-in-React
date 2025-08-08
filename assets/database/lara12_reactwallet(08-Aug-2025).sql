-- phpMyAdmin SQL Dump
-- version 5.2.0
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Generation Time: Aug 08, 2025 at 04:33 PM
-- Server version: 10.4.27-MariaDB
-- PHP Version: 8.2.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `lara12_reactwallet`
--

-- --------------------------------------------------------

--
-- Table structure for table `cache`
--

CREATE TABLE `cache` (
  `key` varchar(255) NOT NULL,
  `value` mediumtext NOT NULL,
  `expiration` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `cache_locks`
--

CREATE TABLE `cache_locks` (
  `key` varchar(255) NOT NULL,
  `owner` varchar(255) NOT NULL,
  `expiration` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `colors`
--

CREATE TABLE `colors` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `user_id` bigint(20) UNSIGNED NOT NULL,
  `color_name` varchar(255) DEFAULT NULL,
  `color_code` varchar(255) NOT NULL,
  `color_slug` varchar(255) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `colors`
--

INSERT INTO `colors` (`id`, `user_id`, `color_name`, `color_code`, `color_slug`, `created_at`, `updated_at`) VALUES
(1, 1, 'black', '#000000', NULL, '2025-07-12 16:06:15', '2025-07-12 16:06:15'),
(2, 1, 'Blue', '#1e1ca6', NULL, '2025-07-12 16:06:32', '2025-07-12 16:06:32'),
(3, 1, 'Green', '#2ca01c', NULL, '2025-07-12 16:06:41', '2025-07-12 16:06:41'),
(4, 1, 'Baby Pink', '#e557aa', NULL, '2025-07-12 16:06:59', '2025-07-16 21:18:26');

-- --------------------------------------------------------

--
-- Table structure for table `failed_jobs`
--

CREATE TABLE `failed_jobs` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `uuid` varchar(255) NOT NULL,
  `connection` text NOT NULL,
  `queue` text NOT NULL,
  `payload` longtext NOT NULL,
  `exception` longtext NOT NULL,
  `failed_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `jobs`
--

CREATE TABLE `jobs` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `queue` varchar(255) NOT NULL,
  `payload` longtext NOT NULL,
  `attempts` tinyint(3) UNSIGNED NOT NULL,
  `reserved_at` int(10) UNSIGNED DEFAULT NULL,
  `available_at` int(10) UNSIGNED NOT NULL,
  `created_at` int(10) UNSIGNED NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `job_batches`
--

CREATE TABLE `job_batches` (
  `id` varchar(255) NOT NULL,
  `name` varchar(255) NOT NULL,
  `total_jobs` int(11) NOT NULL,
  `pending_jobs` int(11) NOT NULL,
  `failed_jobs` int(11) NOT NULL,
  `failed_job_ids` longtext NOT NULL,
  `options` mediumtext DEFAULT NULL,
  `cancelled_at` int(11) DEFAULT NULL,
  `created_at` int(11) NOT NULL,
  `finished_at` int(11) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `migrations`
--

CREATE TABLE `migrations` (
  `id` int(10) UNSIGNED NOT NULL,
  `migration` varchar(255) NOT NULL,
  `batch` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `migrations`
--

INSERT INTO `migrations` (`id`, `migration`, `batch`) VALUES
(1, '0001_01_01_000000_create_users_table', 1),
(2, '0001_01_01_000001_create_cache_table', 1),
(3, '0001_01_01_000002_create_jobs_table', 1),
(4, '2025_03_27_075236_create_wallet_cats_table', 1),
(5, '2025_03_30_102754_create_wallet_sub_cats_table', 1),
(6, '2025_04_11_042729_create_tags_table', 1),
(7, '2025_05_18_131529_create_colors_table', 1),
(8, '2025_06_20_104103_create_task_lists_table', 1),
(9, '2025_06_20_104139_create_tasks_table', 1),
(10, '2025_06_26_072629_create_transactions_table', 1),
(11, '2025_07_12_122925_create_transaction_histories_table', 1);

-- --------------------------------------------------------

--
-- Table structure for table `password_reset_tokens`
--

CREATE TABLE `password_reset_tokens` (
  `email` varchar(255) NOT NULL,
  `token` varchar(255) NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `sessions`
--

CREATE TABLE `sessions` (
  `id` varchar(255) NOT NULL,
  `user_id` bigint(20) UNSIGNED DEFAULT NULL,
  `ip_address` varchar(45) DEFAULT NULL,
  `user_agent` text DEFAULT NULL,
  `payload` longtext NOT NULL,
  `last_activity` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `sessions`
--

INSERT INTO `sessions` (`id`, `user_id`, `ip_address`, `user_agent`, `payload`, `last_activity`) VALUES
('8R90fPj02pTbkeY2iIZOqHZKHoHRDHeeA8TaV5fO', 1, '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/139.0.0.0 Safari/537.36', 'YTo1OntzOjY6Il90b2tlbiI7czo0MDoiOXF0dW9tdzQyb0FJdENMNGlXVEhYbTl2VkhJU0RhV2t0a1JnTjNiYyI7czozOiJ1cmwiO2E6MDp7fXM6OToiX3ByZXZpb3VzIjthOjE6e3M6MzoidXJsIjtzOjM0OiJodHRwOi8vMTI3LjAuMC4xOjgwMDAvdHJhbnNhY3Rpb25zIjt9czo2OiJfZmxhc2giO2E6Mjp7czozOiJvbGQiO2E6MDp7fXM6MzoibmV3IjthOjA6e319czo1MDoibG9naW5fd2ViXzU5YmEzNmFkZGMyYjJmOTQwMTU4MGYwMTRjN2Y1OGVhNGUzMDk4OWQiO2k6MTt9', 1754650676);

-- --------------------------------------------------------

--
-- Table structure for table `tags`
--

CREATE TABLE `tags` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `user_id` bigint(20) UNSIGNED NOT NULL,
  `name` varchar(255) NOT NULL,
  `slug` varchar(255) NOT NULL,
  `color` varchar(255) DEFAULT NULL,
  `icon` varchar(255) DEFAULT NULL,
  `status` varchar(255) NOT NULL DEFAULT '0',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `tags`
--

INSERT INTO `tags` (`id`, `user_id`, `name`, `slug`, `color`, `icon`, `status`, `created_at`, `updated_at`) VALUES
(1, 1, 'Ea est dolor ut lab', 'ea-est-dolor-ut-lab-687287cfa4c83', '#51f4be', 'Consequatur Eu cons', 'active', '2025-07-12 16:05:35', '2025-07-12 16:05:35'),
(2, 1, 'Quo veritatis reicie', 'quo-veritatis-reicie-687287d25c84f', '#1b3d7c', 'Tempora quisquam inc', 'active', '2025-07-12 16:05:38', '2025-07-12 16:05:38'),
(3, 1, 'Est quod culpa iste', 'est-quod-culpa-iste-687287d4d5011', '#9afe8b', 'Ad do quia ipsum ea', 'active', '2025-07-12 16:05:40', '2025-07-12 16:05:40');

-- --------------------------------------------------------

--
-- Table structure for table `tasks`
--

CREATE TABLE `tasks` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `title` varchar(255) DEFAULT NULL,
  `description` text DEFAULT NULL,
  `due_date` date DEFAULT NULL,
  `is_completed` tinyint(1) NOT NULL DEFAULT 0,
  `task_list_id` bigint(20) UNSIGNED NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `tasks`
--

INSERT INTO `tasks` (`id`, `title`, `description`, `due_date`, `is_completed`, `task_list_id`, `created_at`, `updated_at`) VALUES
(1, 'প্যারাডক্সিক্যাল সাজিদ', NULL, NULL, 1, 2, '2025-07-26 04:22:14', '2025-07-26 04:22:14'),
(2, 'কোরাআন  থেকে নেওয়া জীবনের পাঠ', NULL, NULL, 1, 2, '2025-07-26 04:25:13', '2025-07-26 04:25:13'),
(3, 'আর রাহিকুল মাখতুম', NULL, NULL, 1, 2, '2025-07-26 04:26:38', '2025-07-26 04:26:38'),
(4, 'কপালকুণ্ডলা', 'বঙ্কিমচন্দ্র চট্টোপাধ্যায়', NULL, 1, 2, '2025-07-26 04:28:37', '2025-07-26 04:28:37'),
(5, 'ইন্দুবালা ভাতের হোটেল', NULL, NULL, 1, 2, '2025-07-26 04:30:26', '2025-07-26 04:30:26'),
(6, 'শাপমোচন', 'ফাল্গুনী মুখোপাধ্যায়', NULL, 1, 2, '2025-07-26 04:31:33', '2025-07-26 04:33:16'),
(7, 'আরণ্যক', 'বিভূতিভূষণ বন্দ্যোপাধ্যায়', NULL, 1, 2, '2025-07-26 04:33:09', '2025-07-26 04:33:13'),
(8, 'দেবদাস', 'শরৎচন্দ্রে', NULL, 1, 2, '2025-07-26 04:34:26', '2025-07-26 04:34:26'),
(9, 'তৃষ্ণা', 'জহির রায়হান', NULL, 1, 2, '2025-07-26 04:37:12', '2025-07-26 04:37:12'),
(10, 'ট্রাফিক জ্যাম', 'আদেল পারভেজ', NULL, 1, 2, '2025-07-26 04:41:12', '2025-07-26 04:41:12'),
(11, 'ইছামতি', 'বিভূতিভূষণ বন্দ্যোপাধ্যায়', NULL, 1, 2, '2025-07-26 04:43:11', '2025-07-26 04:43:11'),
(12, 'থ্রি এ এম', 'নিক পিরোগ', NULL, 1, 2, '2025-07-26 04:44:22', '2025-07-26 04:44:22'),
(13, 'থ্রি : টেন এ এম', NULL, NULL, 1, 2, '2025-07-26 04:46:02', '2025-08-01 09:42:57'),
(14, 'থ্রি : টোয়েন্টিওয়ান এ এম', NULL, NULL, 1, 2, '2025-07-26 04:46:39', '2025-08-01 09:43:00'),
(15, 'থ্রি: থার্টিফোর এ এম', 'নিক পিরোগ', NULL, 1, 2, '2025-07-26 04:47:02', '2025-08-01 09:42:50'),
(16, 'মিসির আলি সমগ্র', NULL, NULL, 1, 2, '2025-07-26 04:47:29', '2025-07-26 04:47:29'),
(17, 'আসমানিরা তিন বোন', NULL, NULL, 1, 2, '2025-07-26 04:48:10', '2025-07-26 04:48:18'),
(18, 'সমুদ্র বিলাস', NULL, NULL, 1, 2, '2025-07-26 04:49:20', '2025-07-26 04:49:20'),
(19, 'সমুদ্র বিলাস', 'রবীন্দ্রনাথ ঠাকুর', NULL, 1, 2, '2025-07-26 04:50:35', '2025-07-26 04:50:35'),
(20, 'ঘরে বাইরে', 'রবীন্দ্রনাথ ঠাকুর', NULL, 1, 2, '2025-07-26 04:51:21', '2025-07-26 04:51:21'),
(21, 'Ei Shob Din Ratri', 'Humayun Ahmed', '2025-07-30', 0, 4, '2025-08-01 09:45:51', '2025-08-01 09:46:24');

-- --------------------------------------------------------

--
-- Table structure for table `task_lists`
--

CREATE TABLE `task_lists` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `title` varchar(255) NOT NULL,
  `description` text DEFAULT NULL,
  `user_id` bigint(20) UNSIGNED NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `task_lists`
--

INSERT INTO `task_lists` (`id`, `title`, `description`, `user_id`, `created_at`, `updated_at`) VALUES
(1, 'Book', NULL, 1, '2025-07-26 04:18:18', '2025-07-26 04:18:18'),
(2, 'Rodela Books', 'Total Book Rodela Buy', 1, '2025-07-26 04:18:44', '2025-08-01 09:47:27'),
(4, 'Rodela WishList', 'New Book List', 1, '2025-08-01 09:46:05', '2025-08-01 09:47:10');

-- --------------------------------------------------------

--
-- Table structure for table `transactions`
--

CREATE TABLE `transactions` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `user_id` bigint(20) UNSIGNED NOT NULL,
  `name` varchar(255) NOT NULL,
  `target_amount` varchar(255) DEFAULT NULL,
  `saved_amount` varchar(255) DEFAULT NULL,
  `target_date` varchar(255) DEFAULT NULL,
  `current_date` varchar(255) DEFAULT NULL,
  `note` varchar(255) DEFAULT NULL,
  `slug` varchar(255) DEFAULT NULL,
  `icon` varchar(255) DEFAULT NULL,
  `color_id` varchar(255) DEFAULT NULL,
  `status` enum('active','inactive') NOT NULL DEFAULT 'active',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `transactions`
--

INSERT INTO `transactions` (`id`, `user_id`, `name`, `target_amount`, `saved_amount`, `target_date`, `current_date`, `note`, `slug`, `icon`, `color_id`, `status`, `created_at`, `updated_at`) VALUES
(1, 1, 'Tusher', '1500.00', '1300.00', '2025-10-17', '2025-07-25', NULL, NULL, NULL, '4', 'inactive', '2025-07-12 16:07:19', '2025-07-19 10:11:06'),
(2, 1, 'Provat', '300.00', '100.00', NULL, NULL, NULL, NULL, NULL, '2', 'active', '2025-07-13 12:30:31', '2025-08-08 08:41:50'),
(3, 1, 'hello', '2000.00', '0', NULL, NULL, NULL, NULL, NULL, '2', 'active', '2025-07-13 13:14:57', '2025-07-19 10:14:59'),
(19, 1, 'Ruthy', '1455.00', '2910.00', NULL, NULL, NULL, NULL, NULL, '4', 'active', '2025-07-23 04:04:49', '2025-08-08 08:35:53'),
(20, 1, '!World', '500.00', '550.00', '2025-08-20', '2025-08-08', NULL, NULL, NULL, '2', 'active', '2025-08-08 08:04:10', '2025-08-08 09:50:14');

-- --------------------------------------------------------

--
-- Table structure for table `transaction_histories`
--

CREATE TABLE `transaction_histories` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `transaction_id` bigint(20) UNSIGNED NOT NULL,
  `type` enum('income','expense','transfer','refund','withdrawal','gift') NOT NULL DEFAULT 'income',
  `amount` decimal(15,2) NOT NULL DEFAULT 0.00,
  `payment_method` enum('cash','bkash','nagad','rocket','bank','other') NOT NULL DEFAULT 'cash',
  `charge` varchar(255) DEFAULT NULL,
  `status` enum('pending','completed','failed') NOT NULL DEFAULT 'pending',
  `transaction_ref` varchar(255) DEFAULT NULL,
  `date` date DEFAULT NULL,
  `time` time DEFAULT NULL,
  `attachment` varchar(255) DEFAULT NULL,
  `note` text DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `transaction_histories`
--

INSERT INTO `transaction_histories` (`id`, `transaction_id`, `type`, `amount`, `payment_method`, `charge`, `status`, `transaction_ref`, `date`, `time`, `attachment`, `note`, `created_at`, `updated_at`) VALUES
(10, 1, 'expense', '1500.00', 'cash', NULL, 'completed', NULL, '2025-07-07', NULL, NULL, NULL, '2025-07-13 12:06:05', '2025-07-19 10:10:52'),
(57, 2, 'expense', '300.00', 'cash', NULL, 'pending', NULL, '2025-07-07', NULL, NULL, NULL, '2025-07-19 09:40:21', '2025-08-01 09:56:16'),
(58, 2, 'income', '100.00', 'bkash', '0', 'completed', 'CGH0PR2NU8', NULL, NULL, NULL, NULL, '2025-07-19 09:40:41', '2025-08-01 10:02:44'),
(61, 2, 'gift', '50.00', 'cash', NULL, 'completed', NULL, NULL, NULL, NULL, NULL, '2025-07-19 09:53:03', '2025-07-19 09:53:03'),
(64, 1, 'gift', '200.00', 'cash', NULL, 'completed', NULL, NULL, NULL, NULL, NULL, '2025-07-19 10:10:32', '2025-07-19 10:10:32'),
(65, 1, 'income', '1300.00', 'cash', NULL, 'completed', NULL, NULL, NULL, NULL, NULL, '2025-07-19 10:11:06', '2025-07-19 10:11:06'),
(66, 3, 'expense', '2000.00', 'cash', NULL, 'completed', NULL, NULL, NULL, NULL, NULL, '2025-07-19 10:12:32', '2025-07-19 10:12:45'),
(67, 3, 'gift', '300.00', 'cash', NULL, 'completed', NULL, NULL, NULL, NULL, NULL, '2025-07-19 10:13:06', '2025-07-19 10:13:06'),
(68, 19, 'expense', '1000.00', 'cash', NULL, 'completed', NULL, '2025-07-12', NULL, NULL, NULL, '2025-07-23 04:06:22', '2025-07-23 04:06:22'),
(69, 19, 'income', '800.00', 'bkash', '14.80', 'completed', 'CGC4LXWIT6', '2025-07-12', NULL, NULL, NULL, '2025-07-23 04:21:16', '2025-07-23 04:21:16'),
(70, 19, 'income', '2000.00', 'bkash', '37', 'completed', 'CGH6Q2GXRC', '2025-07-17', NULL, NULL, NULL, '2025-07-23 04:25:30', '2025-07-23 04:25:30'),
(71, 19, 'expense', '455.00', 'cash', NULL, 'completed', NULL, NULL, NULL, NULL, 'Parchel Receive', '2025-07-23 04:26:21', '2025-08-08 08:35:53'),
(72, 19, 'income', '110.00', 'cash', NULL, 'completed', NULL, NULL, NULL, NULL, 'Brekfast - {\"Burger\", \"Laddu\"}', '2025-07-23 04:27:31', '2025-07-23 04:27:31'),
(73, 20, 'expense', '500.00', 'cash', NULL, 'completed', NULL, '2025-08-04', NULL, NULL, NULL, '2025-08-08 08:04:34', '2025-08-08 09:12:50'),
(74, 20, 'income', '350.00', 'cash', NULL, 'completed', NULL, '2025-08-01', NULL, NULL, NULL, '2025-08-08 08:04:51', '2025-08-08 09:35:38'),
(81, 20, 'income', '200.00', 'nagad', '10', 'pending', 'TXN-YzmOpylHSF', '2025-08-17', NULL, NULL, NULL, '2025-08-08 09:30:33', '2025-08-08 09:35:04'),
(82, 20, 'gift', '220.00', 'rocket', '5', 'failed', 'TXN-GNoHmqzTon', NULL, NULL, NULL, NULL, '2025-08-08 09:34:01', '2025-08-08 09:35:14');

-- --------------------------------------------------------

--
-- Table structure for table `users`
--

CREATE TABLE `users` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `name` varchar(255) NOT NULL,
  `email` varchar(255) NOT NULL,
  `email_verified_at` timestamp NULL DEFAULT NULL,
  `password` varchar(255) NOT NULL,
  `remember_token` varchar(100) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `users`
--

INSERT INTO `users` (`id`, `name`, `email`, `email_verified_at`, `password`, `remember_token`, `created_at`, `updated_at`) VALUES
(1, 'Super Admin', 'admin@email.com', NULL, '$2y$12$7Usnw2rsCNDaSKKeNGtfquHHgU0PGDwfPG6y6GIUo0kdJ4grzLO46', NULL, '2025-07-12 16:04:48', '2025-07-12 16:04:48');

-- --------------------------------------------------------

--
-- Table structure for table `wallet_cats`
--

CREATE TABLE `wallet_cats` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `name` varchar(255) NOT NULL,
  `category_slug` varchar(255) NOT NULL,
  `category_nature` enum('none','want','must','need') NOT NULL DEFAULT 'none',
  `category_icon` varchar(255) DEFAULT NULL,
  `color` varchar(255) DEFAULT NULL,
  `status` varchar(255) NOT NULL DEFAULT '0',
  `user_id` bigint(20) UNSIGNED NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `wallet_cats`
--

INSERT INTO `wallet_cats` (`id`, `name`, `category_slug`, `category_nature`, `category_icon`, `color`, `status`, `user_id`, `created_at`, `updated_at`) VALUES
(1, 'Kendall Walter', 'kendall-walter-687287bde4c87', 'want', 'Accusantium ea dolor', '#a029ea', 'active', 1, '2025-07-12 16:05:17', '2025-07-12 16:05:17'),
(2, 'Donna Bean', 'donna-bean-687287c090077', 'none', 'Ipsam dolor voluptat', '#5ec3d1', 'active', 1, '2025-07-12 16:05:20', '2025-07-12 16:05:20');

-- --------------------------------------------------------

--
-- Table structure for table `wallet_sub_cats`
--

CREATE TABLE `wallet_sub_cats` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `category_id` bigint(20) UNSIGNED NOT NULL,
  `name` varchar(255) NOT NULL,
  `subcat_slug` varchar(255) NOT NULL,
  `nature` enum('none','want','must','need') NOT NULL DEFAULT 'none',
  `subcat_icon` varchar(255) DEFAULT NULL,
  `color` varchar(255) DEFAULT NULL,
  `status` varchar(255) NOT NULL DEFAULT '0',
  `user_id` bigint(20) UNSIGNED NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `wallet_sub_cats`
--

INSERT INTO `wallet_sub_cats` (`id`, `category_id`, `name`, `subcat_slug`, `nature`, `subcat_icon`, `color`, `status`, `user_id`, `created_at`, `updated_at`) VALUES
(1, 2, 'Emily Bullock', 'emily-bullock-687287c6bdc53', 'none', 'Commodo nihil nulla', '#c7ee5e', 'active', 1, '2025-07-12 16:05:26', '2025-07-12 16:05:26'),
(2, 2, 'Halee Harding', 'halee-harding-687287ca915bc', 'want', 'Delectus in quibusd', '#ae18ad', 'active', 1, '2025-07-12 16:05:30', '2025-07-12 16:05:30');

--
-- Indexes for dumped tables
--

--
-- Indexes for table `cache`
--
ALTER TABLE `cache`
  ADD PRIMARY KEY (`key`);

--
-- Indexes for table `cache_locks`
--
ALTER TABLE `cache_locks`
  ADD PRIMARY KEY (`key`);

--
-- Indexes for table `colors`
--
ALTER TABLE `colors`
  ADD PRIMARY KEY (`id`),
  ADD KEY `colors_user_id_foreign` (`user_id`);

--
-- Indexes for table `failed_jobs`
--
ALTER TABLE `failed_jobs`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `failed_jobs_uuid_unique` (`uuid`);

--
-- Indexes for table `jobs`
--
ALTER TABLE `jobs`
  ADD PRIMARY KEY (`id`),
  ADD KEY `jobs_queue_index` (`queue`);

--
-- Indexes for table `job_batches`
--
ALTER TABLE `job_batches`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `migrations`
--
ALTER TABLE `migrations`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `password_reset_tokens`
--
ALTER TABLE `password_reset_tokens`
  ADD PRIMARY KEY (`email`);

--
-- Indexes for table `sessions`
--
ALTER TABLE `sessions`
  ADD PRIMARY KEY (`id`),
  ADD KEY `sessions_user_id_index` (`user_id`),
  ADD KEY `sessions_last_activity_index` (`last_activity`);

--
-- Indexes for table `tags`
--
ALTER TABLE `tags`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `tags_name_unique` (`name`),
  ADD KEY `tags_user_id_foreign` (`user_id`);

--
-- Indexes for table `tasks`
--
ALTER TABLE `tasks`
  ADD PRIMARY KEY (`id`),
  ADD KEY `tasks_task_list_id_foreign` (`task_list_id`);

--
-- Indexes for table `task_lists`
--
ALTER TABLE `task_lists`
  ADD PRIMARY KEY (`id`),
  ADD KEY `task_lists_user_id_foreign` (`user_id`);

--
-- Indexes for table `transactions`
--
ALTER TABLE `transactions`
  ADD PRIMARY KEY (`id`),
  ADD KEY `transactions_user_id_foreign` (`user_id`);

--
-- Indexes for table `transaction_histories`
--
ALTER TABLE `transaction_histories`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `transaction_histories_transaction_ref_unique` (`transaction_ref`),
  ADD KEY `transaction_histories_transaction_id_foreign` (`transaction_id`);

--
-- Indexes for table `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `users_email_unique` (`email`);

--
-- Indexes for table `wallet_cats`
--
ALTER TABLE `wallet_cats`
  ADD PRIMARY KEY (`id`),
  ADD KEY `wallet_cats_user_id_foreign` (`user_id`);

--
-- Indexes for table `wallet_sub_cats`
--
ALTER TABLE `wallet_sub_cats`
  ADD PRIMARY KEY (`id`),
  ADD KEY `wallet_sub_cats_category_id_foreign` (`category_id`),
  ADD KEY `wallet_sub_cats_user_id_foreign` (`user_id`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `colors`
--
ALTER TABLE `colors`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- AUTO_INCREMENT for table `failed_jobs`
--
ALTER TABLE `failed_jobs`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `jobs`
--
ALTER TABLE `jobs`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `migrations`
--
ALTER TABLE `migrations`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=12;

--
-- AUTO_INCREMENT for table `tags`
--
ALTER TABLE `tags`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT for table `tasks`
--
ALTER TABLE `tasks`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=22;

--
-- AUTO_INCREMENT for table `task_lists`
--
ALTER TABLE `task_lists`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- AUTO_INCREMENT for table `transactions`
--
ALTER TABLE `transactions`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=21;

--
-- AUTO_INCREMENT for table `transaction_histories`
--
ALTER TABLE `transaction_histories`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=83;

--
-- AUTO_INCREMENT for table `users`
--
ALTER TABLE `users`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT for table `wallet_cats`
--
ALTER TABLE `wallet_cats`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT for table `wallet_sub_cats`
--
ALTER TABLE `wallet_sub_cats`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `colors`
--
ALTER TABLE `colors`
  ADD CONSTRAINT `colors_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `tags`
--
ALTER TABLE `tags`
  ADD CONSTRAINT `tags_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `tasks`
--
ALTER TABLE `tasks`
  ADD CONSTRAINT `tasks_task_list_id_foreign` FOREIGN KEY (`task_list_id`) REFERENCES `task_lists` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `task_lists`
--
ALTER TABLE `task_lists`
  ADD CONSTRAINT `task_lists_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `transactions`
--
ALTER TABLE `transactions`
  ADD CONSTRAINT `transactions_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `transaction_histories`
--
ALTER TABLE `transaction_histories`
  ADD CONSTRAINT `transaction_histories_transaction_id_foreign` FOREIGN KEY (`transaction_id`) REFERENCES `transactions` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `wallet_cats`
--
ALTER TABLE `wallet_cats`
  ADD CONSTRAINT `wallet_cats_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `wallet_sub_cats`
--
ALTER TABLE `wallet_sub_cats`
  ADD CONSTRAINT `wallet_sub_cats_category_id_foreign` FOREIGN KEY (`category_id`) REFERENCES `wallet_cats` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `wallet_sub_cats_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
