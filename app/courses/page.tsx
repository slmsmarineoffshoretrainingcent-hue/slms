'use client';

import React, { useState, useMemo, useEffect } from 'react';
import { Search, Filter, ShieldCheck, BookOpen } from 'lucide-react';
import { useLanguage } from '@/components/LanguageContext';
import CourseCard from '@/components/CourseCard';
import CourseModal from '@/components/CourseModal';
import { COURSES_DATA, Course, normalizeCourse } from '@/lib/coursesData';

export default function CoursesPage() {
  const { lang, t } = useLanguage();
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [coursesList, setCoursesList] = useState<Course[]>(COURSES_DATA);
  const [dbCategories, setDbCategories] = useState<{ id: string; name: string; slug: string }[]>([]);

  useEffect(() => {
    let mounted = true;

    // Fetch dynamic courses
    fetch('/api/courses?activeOnly=true')
      .then((res) => res.json())
      .then((data) => {
        if (mounted && data.success && Array.isArray(data.courses) && data.courses.length > 0) {
          const normalized = data.courses.map(normalizeCourse);
          setCoursesList(normalized);
        }
      })
      .catch((err) => {
        console.warn('Failed to fetch dynamic courses from API, using static COURSES_DATA:', err);
      });

    // Fetch dynamic active course categories
    fetch('/api/course-categories?activeOnly=true')
      .then((res) => res.json())
      .then((data) => {
        if (mounted && data.success && Array.isArray(data.categories) && data.categories.length > 0) {
          setDbCategories(
            data.categories.map((c: any) => ({
              id: c.slug || c.id,
              name: c.name,
              slug: c.slug
            }))
          );
        }
      })
      .catch((err) => {
        console.warn('Failed to fetch dynamic categories from API:', err);
      });

    return () => {
      mounted = false;
    };
  }, []);

  const categories = useMemo(() => {
    const list: { id: string; label: string; name?: string; slug?: string }[] = [
      { id: 'all', label: t('catAll') }
    ];

    if (dbCategories.length > 0) {
      dbCategories.forEach((cat) => {
        list.push({
          id: cat.slug || cat.id,
          label: cat.name,
          name: cat.name,
          slug: cat.slug
        });
      });
    } else {
      // Default fallback
      list.push(
        { id: 'first-aid', label: t('catBasic'), slug: 'first-aid', name: 'First Aid & Medical' },
        { id: 'firefighting', label: t('catFire'), slug: 'firefighting', name: 'Firefighting' },
        { id: 'security', label: t('catSecurity'), slug: 'security', name: 'Maritime Security' },
        { id: 'survival', label: 'Survival (BST)', slug: 'survival', name: 'Survival (BST)' },
        { id: 'advanced', label: t('catAdvanced'), slug: 'advanced', name: 'Advanced Courses' }
      );
    }

    // Inspect coursesList to see if any course has a legacy category not matched by list
    const knownValues = new Set<string>();
    list.forEach((item) => {
      knownValues.add(item.id.toLowerCase());
      if (item.slug) knownValues.add(item.slug.toLowerCase());
      if (item.name) knownValues.add(item.name.toLowerCase());
      knownValues.add(item.label.toLowerCase());
    });

    coursesList.forEach((course) => {
      const cCat = (course.category || '').trim();
      if (!cCat) return;
      const lower = cCat.toLowerCase();

      const isKnown = Array.from(knownValues).some(
        (val) => val === lower || lower.includes(val) || val.includes(lower)
      );

      if (!isKnown) {
        knownValues.add(lower);
        list.push({
          id: lower,
          label: cCat,
          name: cCat,
          slug: lower
        });
      }
    });

    return list;
  }, [dbCategories, coursesList, t]);

  const filteredCourses = useMemo(() => {
    return coursesList.filter((course) => {
      const courseCat = (course.category || '').toLowerCase().trim();

      let matchesCategory = selectedCategory === 'all';
      if (!matchesCategory) {
        const selectedCatObj = categories.find((c) => c.id === selectedCategory);
        const targetId = selectedCategory.toLowerCase();
        const targetSlug = selectedCatObj?.slug?.toLowerCase();
        const targetName = selectedCatObj?.name?.toLowerCase();
        const targetLabel = selectedCatObj?.label?.toLowerCase();

        matchesCategory =
          courseCat === targetId ||
          (targetSlug ? courseCat === targetSlug || courseCat.includes(targetSlug) || targetSlug.includes(courseCat) : false) ||
          (targetName ? courseCat === targetName || courseCat.includes(targetName) || targetName.includes(courseCat) : false) ||
          (targetLabel ? courseCat === targetLabel || courseCat.includes(targetLabel) : false) ||
          courseCat.includes(targetId);
      }

      const titleStr = typeof course.title === 'string'
        ? course.title
        : (course.title?.[lang] || course.title?.en || course.title?.es || '');
      const codeStr = course.course_code || course.code || '';
      const stcwStr = course.stcw_ref || course.stcwRef || '';
      const descStr = typeof course.description === 'string'
        ? course.description
        : (course.description?.[lang] || course.description?.en || '');

      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        q === '' ||
        titleStr.toLowerCase().includes(q) ||
        codeStr.toLowerCase().includes(q) ||
        stcwStr.toLowerCase().includes(q) ||
        descStr.toLowerCase().includes(q);

      return matchesCategory && matchesSearch;
    });
  }, [coursesList, selectedCategory, searchQuery, lang]);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        
        {/* Page Header */}
        <div className="space-y-4 text-center max-w-3xl mx-auto">
          <span className="px-3 py-1 rounded-full bg-white border border-sky-200 text-xs font-bold text-[#0088CC] uppercase tracking-widest inline-flex items-center gap-1.5 shadow-sm">
            <BookOpen className="w-3.5 h-3.5" />
            Official STCW Catalog
          </span>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight text-[#002B49]">
            Maritime & Offshore Training Courses
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            Complete directory of maritime and offshore training programs adhering to international IMO conventions and STCW 78/95 Convention with Manila Amendments.
          </p>
        </div>

        {/* Filter Controls Bar */}
        <div className="bg-white p-4 sm:p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
          <div className="flex flex-col md:flex-row gap-4 justify-between items-center">
            
            {/* Search Input */}
            <div className="relative w-full md:w-96">
              <Search className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by title, STCW code or standard..."
                className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-[#0088CC] font-medium"
              />
            </div>

            {/* Category Filter Chips */}
            <div className="flex flex-wrap gap-2 w-full md:w-auto">
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    selectedCategory === cat.id
                      ? 'bg-[#0088CC] text-white shadow-sm border border-[#0088CC]'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200 border border-slate-200'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>

          </div>
        </div>

        {/* Courses Count Indicator */}
        <div className="flex items-center justify-between text-xs text-slate-600 px-2 font-medium">
          <span>Showing <strong className="text-slate-900">{filteredCourses.length}</strong> of {coursesList.length} available courses</span>
          <span className="text-emerald-700 font-semibold flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5" /> AMP Resolution Approved
          </span>
        </div>

        {/* Courses Grid */}
        {filteredCourses.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredCourses.map((course) => (
              <CourseCard
                key={course.id}
                course={course}
                onSelect={(c) => setSelectedCourse(c)}
              />
            ))}
          </div>
        ) : (
          <div className="bg-white p-12 rounded-2xl text-center space-y-4 border border-slate-200 shadow-sm">
            <Filter className="w-10 h-10 text-slate-400 mx-auto" />
            <h3 className="text-lg font-bold text-slate-900">No courses found</h3>
            <p className="text-xs text-slate-600 max-w-md mx-auto">
              Try adjusting your search query or select another category to see available STCW courses.
            </p>
            <button
              onClick={() => { setSelectedCategory('all'); setSearchQuery(''); }}
              className="px-4 py-2 rounded-xl bg-[#0088CC] text-white text-xs font-bold uppercase tracking-wider shadow-sm cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        )}

      </div>

      {/* Detail Modal */}
      <CourseModal course={selectedCourse} onClose={() => setSelectedCourse(null)} />
    </div>
  );
}
