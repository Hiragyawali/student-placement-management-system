-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: localhost
-- Generation Time: Nov 27, 2026 at 03:27 PM
-- Server version: 10.4.32-MariaDB
-- PHP Version: 8.0.30

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `student_placement_system`
--

-- --------------------------------------------------------

--
-- Table structure for table `applications`
--

CREATE TABLE `applications` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `job_id` bigint(20) UNSIGNED NOT NULL,
  `student_id` bigint(20) UNSIGNED NOT NULL,
  `college_id` bigint(20) UNSIGNED NOT NULL,
  `cover_letter` text DEFAULT NULL,
  `status` enum('Applied','Under Review','Shortlisted','Interview Scheduled','Selected','Rejected','Withdrawn') NOT NULL DEFAULT 'Applied',
  `applied_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `colleges`
--

CREATE TABLE `colleges` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `name` varchar(200) NOT NULL,
  `code` varchar(50) NOT NULL,
  `email` varchar(150) NOT NULL,
  `phone` varchar(30) DEFAULT NULL,
  `website` varchar(255) DEFAULT NULL,
  `address` text DEFAULT NULL,
  `city` varchar(100) DEFAULT NULL,
  `state` varchar(100) DEFAULT NULL,
  `country` varchar(100) DEFAULT 'Nepal',
  `status` enum('Active','Pending','Inactive') DEFAULT 'Active',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `colleges`
--

INSERT INTO `colleges` (`id`, `name`, `code`, `email`, `phone`, `website`, `address`, `city`, `state`, `country`, `status`, `created_at`, `updated_at`) VALUES
(2, 'Sikhar Rewards', 'WERDFWERFERS', 'sikharpanthi07@gmail.com', '986 7391430', 'https://sikharpanthi.com.np/', 'gserthgrtdfh', 'tgerg', 'rtgrg', 'Nepal', 'Active', '2026-11-05 08:17:59', '2026-11-05 08:26:28');

-- --------------------------------------------------------

--
-- Table structure for table `companies`
--

CREATE TABLE `companies` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `college_id` bigint(20) UNSIGNED NOT NULL,
  `name` varchar(180) NOT NULL,
  `industry` varchar(150) DEFAULT NULL,
  `website` varchar(255) DEFAULT NULL,
  `email` varchar(150) DEFAULT NULL,
  `phone` varchar(30) DEFAULT NULL,
  `address` text DEFAULT NULL,
  `city` varchar(100) DEFAULT NULL,
  `country` varchar(100) DEFAULT NULL,
  `description` text DEFAULT NULL,
  `status` enum('Active','Inactive') NOT NULL DEFAULT 'Active',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `companies`
--

INSERT INTO `companies` (`id`, `college_id`, `name`, `industry`, `website`, `email`, `phone`, `address`, `city`, `country`, `description`, `status`, `created_at`, `updated_at`) VALUES
(1, 2, 'yarsha byte', 'it', 'https://sikharpanthi.com.np/', 'yarsha@gmail.com', '986 7391422', 'gftdtrdf', 'tgerg', 'Nepal', 'gredsgrdtfghtfnb trhgbtrd', 'Active', '2026-11-15 13:30:36', '2026-11-15 13:30:36'),
(2, 2, 'Samuel', 'it', 'https://sikharpanthi.com.np/', 'sikharpanthi07@gmail.com', 'retr', 'regfesg', 'refgtersg', 'Nepal', 'rgrt', 'Active', '2026-11-15 13:33:59', '2026-11-15 13:39:39');

-- --------------------------------------------------------

--
-- Table structure for table `company_colleges`
--

CREATE TABLE `company_colleges` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `company_id` bigint(20) UNSIGNED NOT NULL,
  `college_id` bigint(20) UNSIGNED NOT NULL,
  `status` enum('Active','Inactive') NOT NULL DEFAULT 'Active',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `company_colleges`
--

INSERT INTO `company_colleges` (`id`, `company_id`, `college_id`, `status`, `created_at`) VALUES
(1, 1, 2, 'Active', '2026-11-16 10:08:17'),
(2, 2, 2, 'Active', '2026-11-16 10:08:17');

-- --------------------------------------------------------

--
-- Table structure for table `jobs`
--

CREATE TABLE `jobs` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `company_id` bigint(20) UNSIGNED NOT NULL,
  `created_by` bigint(20) UNSIGNED DEFAULT NULL,
  `title` varchar(180) NOT NULL,
  `description` text NOT NULL,
  `employment_type` enum('Full-time','Part-time','Internship','Contract') NOT NULL DEFAULT 'Full-time',
  `work_mode` enum('On-site','Remote','Hybrid') NOT NULL DEFAULT 'On-site',
  `location` varchar(180) DEFAULT NULL,
  `salary_min` decimal(12,2) DEFAULT NULL,
  `salary_max` decimal(12,2) DEFAULT NULL,
  `salary_currency` varchar(10) NOT NULL DEFAULT 'NPR',
  `qualification` text DEFAULT NULL,
  `required_skills` text DEFAULT NULL,
  `experience_min_years` decimal(4,1) DEFAULT NULL,
  `experience_max_years` decimal(4,1) DEFAULT NULL,
  `vacancies` int(10) UNSIGNED NOT NULL DEFAULT 1,
  `application_deadline` date NOT NULL,
  `status` enum('Published','Closed','Draft') NOT NULL DEFAULT 'Published',
  `published_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  `experience_type` enum('none','fresher','range','minimum') NOT NULL DEFAULT 'none',
  `min_experience` decimal(4,1) DEFAULT NULL,
  `max_experience` decimal(4,1) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `jobs`
--

INSERT INTO `jobs` (`id`, `company_id`, `created_by`, `title`, `description`, `employment_type`, `work_mode`, `location`, `salary_min`, `salary_max`, `salary_currency`, `qualification`, `required_skills`, `experience_min_years`, `experience_max_years`, `vacancies`, `application_deadline`, `status`, `published_at`, `created_at`, `updated_at`, `experience_type`, `min_experience`, `max_experience`) VALUES
(1, 1, 4, 'dwefd', 'erdfersgvredtbghr', 'Internship', 'Hybrid', 'sdaesfvd', 12.00, 12222.00, 'NPR', 'efswgfrt rt hr', 'HTML, CSS, React, TypeScript', NULL, NULL, 4, '2026-11-30', 'Published', '2026-11-16 10:48:56', '2026-11-16 10:48:56', '2026-11-26 14:35:57', 'none', NULL, NULL),
(2, 1, 4, 'Junior Web Developer', 'We are looking for a motivated Junior Web Developer to join our development team. The candidate will help build and maintain responsive web applications using React.js, PHP, and MySQL. Responsibilities include developing frontend components, integrating APIs, fixing bugs, collaborating with team members, and writing clean, maintainable code.', 'Full-time', 'Hybrid', 'Kathmandu, Nepal', 25000.02, 39999.98, 'NPR', 'Bachelor\'s degree in Computer Science, Information Technology, Software Engineering, or a related field. Fresh graduates with relevant skills and projects are encouraged to apply.', 'HTML, CSS, JavaScript, React.js, PHP, MySQL, REST API, Git, Responsive Design', 0.0, 0.0, 10, '2026-11-30', 'Published', '2026-11-27 08:56:25', '2026-11-27 08:56:25', '2026-11-27 08:56:25', 'none', NULL, NULL);

-- --------------------------------------------------------

--
-- Table structure for table `students`
--

CREATE TABLE `students` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `college_id` bigint(20) UNSIGNED NOT NULL,
  `user_id` bigint(20) UNSIGNED DEFAULT NULL,
  `student_id` varchar(100) NOT NULL,
  `full_name` varchar(150) NOT NULL,
  `email` varchar(150) NOT NULL,
  `phone` varchar(30) DEFAULT NULL,
  `department` varchar(150) DEFAULT NULL,
  `course` varchar(150) DEFAULT NULL,
  `admission_year` year(4) DEFAULT NULL,
  `graduation_year` year(4) DEFAULT NULL,
  `academic_status` enum('Currently Studying','Graduated','Discontinued') NOT NULL DEFAULT 'Currently Studying',
  `semester` varchar(30) DEFAULT NULL,
  `section` varchar(50) DEFAULT NULL,
  `date_of_birth` date DEFAULT NULL,
  `gender` enum('Male','Female','Other') DEFAULT NULL,
  `cgpa` decimal(4,2) DEFAULT NULL,
  `status` enum('Eligible','Not Eligible','Placed','Inactive') DEFAULT 'Eligible',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  `cv_file_path` varchar(255) DEFAULT NULL,
  `cv_original_name` varchar(255) DEFAULT NULL,
  `cv_file_size` int(10) UNSIGNED DEFAULT NULL,
  `cv_uploaded_at` datetime DEFAULT NULL,
  `cv_extracted_text` mediumtext DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `students`
--

INSERT INTO `students` (`id`, `college_id`, `user_id`, `student_id`, `full_name`, `email`, `phone`, `department`, `course`, `admission_year`, `graduation_year`, `academic_status`, `semester`, `section`, `date_of_birth`, `gender`, `cgpa`, `status`, `created_at`, `updated_at`, `cv_file_path`, `cv_original_name`, `cv_file_size`, `cv_uploaded_at`, `cv_extracted_text`) VALUES
(1, 2, 5, '1001', 'viveek aryal', 'viveek@gmail.com', '986 7391431', 'Computer Science', 'bca', '2023', '2027', 'Currently Studying', '1', 'a', '2000-01-01', 'Male', NULL, 'Eligible', '2026-11-10 13:08:32', '2026-11-26 14:29:48', '303ecc97a63cb3b94a5677ae057157e2e1ccf6dba720b054.pdf', 'Curriculum Vitae - Aarav Sharma.pdf', 118983, '2026-11-26 20:01:41', 'Aarav Sharma\nSenior Frontend Developer | React & Tailwind CSS Specialist\nLalitpur, Bagmati Province, Nepal • +977 984-1234567 • aarav.sharma.dev@example.com •\ngithub.com/aaravsharma-dev\n\n\nPROFESSIONAL SUMMARY\nResults-driven Frontend Developer with 4+ years of experience designing and building scalable,\nresponsive web applications using React, TypeScript, and Tailwind CSS. Proven track record of\nimproving Core Web Vitals, architecting modular component libraries, and translating complex UI/UX\ndesigns into clean, accessible production code.\n\nWORK EXPERIENCE\nFrontend Developer — Himalayan Tech Solutions Pvt. Ltd.\nMarch 2024 – Present | Kathmandu, Nepal\n   Architected a modular React and Tailwind CSS design system used across 4 SaaS products,\n   reducing UI development time by 35%.\n   Optimized bundle splitting, lazy loading, and state management with TanStack Query, cutting initial\n   page load times by 42%.\n   Collaborated closely with product designers and backend engineers to deliver responsive\n   dashboards with full WCAG AA accessibility compliance.\nJunior Frontend Engineer — Everest Digital Studio\nJuly 2022 – February 2024 | Lalitpur, Nepal\n   Developed and maintained interactive client portals and e-commerce storefronts using React, Vite,\n   and RESTful APIs.\n   Refactored legacy CSS stylesheets into utility-first Tailwind CSS components, decreasing\n   stylesheet bundle size by 60%.\n\nKEY PROJECTS\nTaskFlow UI — Open-Source React Component Library\n2025 | github.com/aaravsharma-dev/taskflow-ui\n   Built 25+ accessible, zero-dependency UI primitives (modals, data tables, form inputs) styled with\n   Tailwind CSS and TypeScript.\n\n\n\n\nCurriculum Vitae — Aarav Sharma                                                              Page 1 of 2\nEDUCATION\nBachelor of Science in Computer Science and Information Technology (B.Sc. CSIT)\nTribhuvan University | 2022 | Kathmandu, Nepal\n\nTECHNICAL & CORE SKILLS\n Category                                        Skills & Tools\n Frontend                                        React 19, TypeScript, JavaScript (ES6+), Tailwind\n                                                 CSS, HTML5, CSS3, Next.js\n State & Tools                                   Zustand, TanStack Query, Vite, Git, GitHub Actions,\n                                                 Figma, REST APIs\n Languages                                       English (Professional), Nepali (Native), Hindi\n                                                 (Conversational)\n\nCERTIFICATIONS & AWARDS\n   Meta Front-End Developer Professional Certificate — Coursera, 2023\n\n\n\n\nCurriculum Vitae — Aarav Sharma                                                               Page 2 of 2\n'),
(2, 2, NULL, 'TEST001', 'Test Student1', 'test.student@example.com', NULL, 'Computer Science', 'BCA', '2023', '2026', 'Currently Studying', '8th', 'a', NULL, 'Male', 3.50, 'Eligible', '2026-11-13 12:21:07', '2026-11-15 12:59:14', NULL, NULL, NULL, NULL, NULL);

-- --------------------------------------------------------

--
-- Table structure for table `users`
--

CREATE TABLE `users` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `college_id` bigint(20) UNSIGNED DEFAULT NULL,
  `company_id` bigint(20) UNSIGNED DEFAULT NULL,
  `name` varchar(150) NOT NULL,
  `email` varchar(150) NOT NULL,
  `password` varchar(255) NOT NULL,
  `role` enum('super_admin','college_admin','placement_officer','student','company_recruiter') NOT NULL,
  `status` enum('Active','Inactive','Blocked') DEFAULT 'Active',
  `email_verified_at` timestamp NULL DEFAULT NULL,
  `last_login` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `users`
--

INSERT INTO `users` (`id`, `college_id`, `company_id`, `name`, `email`, `password`, `role`, `status`, `email_verified_at`, `last_login`, `created_at`, `updated_at`) VALUES
(1, NULL, NULL, 'hira', 'hira@gmail.com', '$2y$10$VRkmBBLkgpUKlT02Rm7YkecI6.veIGbruFWYUmVlbVE4958ckQTOy', 'super_admin', 'Active', '2026-11-05 08:22:55', '2026-11-20 13:51:56', '2026-11-05 08:22:55', '2026-11-20 13:51:56'),
(2, 2, NULL, 'david billa', 'bkc@gmail.com', '$2y$10$Hhzqa1Y0aXe.eLwm.zPV6eiRh0Df9cDFV8dNqtbBHsFPqUNrxLT3m', 'college_admin', 'Active', NULL, '2026-11-25 05:11:11', '2026-11-07 14:45:26', '2026-11-25 05:11:11'),
(3, 2, NULL, 'Sikhar', 'sikhar@gmail.com', '$2y$10$MYfRKZdvLvUsLP3DS5Km5.QEBnARbTnJXHArUiFFBETPfZpZhqB16', 'placement_officer', 'Active', NULL, '2026-11-20 13:11:33', '2026-11-15 13:13:49', '2026-11-20 13:11:33'),
(4, NULL, 1, 'Sikhar panthi', 'yarsha@gmail.com', '$2y$10$.94s15L0jr.M2tADP.DLbOJmzVdkuKKXo98Vp4rH0Hu2ZL17HTktK', 'company_recruiter', 'Active', NULL, '2026-11-27 08:48:46', '2026-11-16 10:29:49', '2026-11-27 08:48:46'),
(5, 2, NULL, 'viveek aryal', 'viveek@gmail.com', '$2y$10$oVTKRoJVrf9gbKuZAsjQg.8TBHpDY79/lr8L1f1Cla8meLc1MJQyK', 'student', 'Active', NULL, '2026-11-27 08:56:33', '2026-11-20 13:52:30', '2026-11-27 08:56:33');

--
-- Indexes for dumped tables
--

--
-- Indexes for table `applications`
--
ALTER TABLE `applications`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `unique_student_job` (`job_id`,`student_id`),
  ADD KEY `idx_applications_student` (`student_id`),
  ADD KEY `idx_applications_college` (`college_id`),
  ADD KEY `idx_applications_job` (`job_id`),
  ADD KEY `idx_applications_status` (`status`);

--
-- Indexes for table `colleges`
--
ALTER TABLE `colleges`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `code` (`code`),
  ADD UNIQUE KEY `email` (`email`);

--
-- Indexes for table `companies`
--
ALTER TABLE `companies`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `unique_college_company` (`college_id`,`name`),
  ADD KEY `idx_company_status` (`college_id`,`status`);

--
-- Indexes for table `company_colleges`
--
ALTER TABLE `company_colleges`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `unique_company_college` (`company_id`,`college_id`),
  ADD KEY `idx_company_colleges_college` (`college_id`);

--
-- Indexes for table `jobs`
--
ALTER TABLE `jobs`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_jobs_company` (`company_id`),
  ADD KEY `idx_jobs_status` (`status`),
  ADD KEY `idx_jobs_deadline` (`application_deadline`),
  ADD KEY `fk_jobs_recruiter` (`created_by`);

--
-- Indexes for table `students`
--
ALTER TABLE `students`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `unique_college_student_id` (`college_id`,`student_id`),
  ADD UNIQUE KEY `unique_college_student_email` (`college_id`,`email`),
  ADD UNIQUE KEY `unique_student_user` (`user_id`),
  ADD KEY `idx_students_college` (`college_id`),
  ADD KEY `idx_students_course` (`course`),
  ADD KEY `idx_students_graduation` (`graduation_year`);

--
-- Indexes for table `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `email` (`email`),
  ADD KEY `idx_users_college` (`college_id`),
  ADD KEY `idx_users_role` (`role`),
  ADD KEY `idx_users_company` (`company_id`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `applications`
--
ALTER TABLE `applications`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT for table `colleges`
--
ALTER TABLE `colleges`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT for table `companies`
--
ALTER TABLE `companies`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT for table `company_colleges`
--
ALTER TABLE `company_colleges`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT for table `jobs`
--
ALTER TABLE `jobs`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT for table `students`
--
ALTER TABLE `students`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT for table `users`
--
ALTER TABLE `users`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `applications`
--
ALTER TABLE `applications`
  ADD CONSTRAINT `fk_applications_college` FOREIGN KEY (`college_id`) REFERENCES `colleges` (`id`),
  ADD CONSTRAINT `fk_applications_job` FOREIGN KEY (`job_id`) REFERENCES `jobs` (`id`),
  ADD CONSTRAINT `fk_applications_student` FOREIGN KEY (`student_id`) REFERENCES `students` (`id`);

--
-- Constraints for table `companies`
--
ALTER TABLE `companies`
  ADD CONSTRAINT `fk_companies_college` FOREIGN KEY (`college_id`) REFERENCES `colleges` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `company_colleges`
--
ALTER TABLE `company_colleges`
  ADD CONSTRAINT `fk_company_colleges_college` FOREIGN KEY (`college_id`) REFERENCES `colleges` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `fk_company_colleges_company` FOREIGN KEY (`company_id`) REFERENCES `companies` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `jobs`
--
ALTER TABLE `jobs`
  ADD CONSTRAINT `fk_jobs_company` FOREIGN KEY (`company_id`) REFERENCES `companies` (`id`) ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_jobs_recruiter` FOREIGN KEY (`created_by`) REFERENCES `users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE;

--
-- Constraints for table `students`
--
ALTER TABLE `students`
  ADD CONSTRAINT `fk_students_college` FOREIGN KEY (`college_id`) REFERENCES `colleges` (`id`) ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_students_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE;

--
-- Constraints for table `users`
--
ALTER TABLE `users`
  ADD CONSTRAINT `fk_users_college` FOREIGN KEY (`college_id`) REFERENCES `colleges` (`id`) ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_users_company` FOREIGN KEY (`company_id`) REFERENCES `companies` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
