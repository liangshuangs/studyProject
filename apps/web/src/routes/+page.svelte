<script lang="ts">
  import { onMount } from "svelte";
  import { goto } from "$app/navigation";
  import { api } from "$lib/api/client";

  interface Subject {
    id: number;
    key: string;
    name: string;
  }

  interface Grade {
    id: number;
    key: string;
    name: string;
  }

  interface Course {
    id: number;
    title: string;
    description: string;
    subject: { key: string; name: string };
    gradeLevel: { key: string; name: string };
    lessonCount: number;
  }

  let subjects = $state<Subject[]>([]);
  let grades = $state<Grade[]>([]);
  let courses = $state<Course[]>([]);
  let loading = $state(true);
  let selectedSubject = $state<string | null>(null);
  let selectedGrade = $state<string | null>(null);
  let loadingCourses = $state(false);
  let menuOpen = $state(false);

  onMount(async () => {
    try {
      [subjects, grades] = await Promise.all([
        api.subjects.getAll(),
        api.subjects.getGrades(),
      ]);
    } catch (error) {
      console.error("加载数据失败:", error);
    } finally {
      loading = false;
    }
  });

  async function selectCategory(subjectKey: string, gradeKey: string) {
    selectedSubject = subjectKey;
    selectedGrade = gradeKey;
    menuOpen = false;
    loadingCourses = true;

    try {
      courses = await api.courses.getAll({
        subject: subjectKey,
        grade: gradeKey,
      });
    } catch (error) {
      console.error("加载课程失败:", error);
      courses = [];
    } finally {
      loadingCourses = false;
    }
  }

  function viewCourse(courseId: number) {
    goto(`/course/${courseId}`);
  }

  function getSubjectName(key: string) {
    return subjects.find((s) => s.key === key)?.name || "";
  }

  function getGradeName(key: string) {
    return grades.find((g) => g.key === key)?.name || "";
  }

  // 为不同学科分配颜色和图标
  function getSubjectStyle(key: string) {
    const styles: Record<string, { bg: string; hover: string; text: string; icon: string }> = {
      english: { bg: 'bg-blue-400', hover: 'hover:bg-blue-500', text: 'text-blue-600', icon: '🌈' },
      chinese: { bg: 'bg-pink-400', hover: 'hover:bg-pink-500', text: 'text-pink-600', icon: '📖' },
      math: { bg: 'bg-green-400', hover: 'hover:bg-green-500', text: 'text-green-600', icon: '🎯' },
    };
    return styles[key] || { bg: 'bg-purple-400', hover: 'hover:bg-purple-500', text: 'text-purple-600', icon: '⭐' };
  }

  const gradeColors = ['bg-yellow-400', 'bg-orange-400', 'bg-red-400'];
</script>

<div class="container mx-auto px-4 py-4 md:py-8">
  {#if loading}
    <div class="text-center py-20">
      <div class="text-6xl mb-4 animate-bounce">🎈</div>
      <p class="text-xl font-bold text-gray-700">正在加载...</p>
    </div>
  {:else}
    <!-- 移动端菜单按钮 -->
    <button
      class="md:hidden mb-4 w-full py-4 px-6 bg-gradient-to-r from-blue-400 to-purple-400 text-white font-bold rounded-2xl shadow-lg transform transition hover:scale-105"
      onclick={() => (menuOpen = !menuOpen)}
    >
      <span class="text-2xl">{menuOpen ? '📚 关闭目录' : '🎒 打开学科目录'}</span>
    </button>

    <div class="flex flex-col md:flex-row gap-4 md:gap-6">
      <!-- 左侧目录 -->
      <div
        class="w-full md:w-80 flex-shrink-0 {menuOpen ? 'block' : 'hidden md:block'}"
      >
        <div class="bg-white rounded-3xl shadow-xl p-4 md:p-6 max-h-[70vh] md:max-h-[calc(100vh-200px)] overflow-y-auto border-4 border-purple-200">
          <h2 class="text-2xl md:text-3xl font-bold mb-6 text-center bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent sticky top-0 bg-white pb-3">
            🎨 学科目录
          </h2>

          <div class="space-y-4 md:space-y-6">
            {#each subjects as subject, sIndex}
              {@const style = getSubjectStyle(subject.key)}
              <div class="bg-gradient-to-br from-white to-gray-50 rounded-2xl p-4 shadow-md border-2 border-gray-100">
                <h3 class="text-xl md:text-2xl font-bold mb-3 flex items-center gap-2">
                  <span class="text-3xl">{style.icon}</span>
                  <span class="{style.text}">{subject.name}</span>
                </h3>
                <div class="space-y-2 ml-2">
                  {#each grades as grade, gIndex}
                    {@const isSelected = selectedSubject === subject.key && selectedGrade === grade.key}
                    <button
                      class="w-full text-left px-4 py-3 rounded-xl transition-all transform text-base md:text-lg font-semibold
                        {isSelected
                          ? `${style.bg} text-white shadow-lg scale-105`
                          : `bg-gray-100 ${style.text} hover:bg-gray-200 ${style.hover} hover:text-white hover:scale-102`}"
                      onclick={() => selectCategory(subject.key, grade.key)}
                    >
                      <span class="inline-block mr-2">{isSelected ? '🎯' : '📝'}</span>
                      {grade.name}
                    </button>
                  {/each}
                </div>
              </div>
            {/each}
          </div>
        </div>
      </div>

      <!-- 右侧内容 -->
      <div class="flex-1 min-w-0">
        <div class="bg-white rounded-3xl shadow-xl p-6 md:p-8 min-h-[60vh] md:min-h-[calc(100vh-200px)] overflow-y-auto border-4 border-blue-200">
          {#if !selectedSubject || !selectedGrade}
            <div class="flex items-center justify-center min-h-[50vh] text-center">
              <div class="animate-pulse">
                <div class="text-8xl mb-6">🎓</div>
                <h3 class="text-3xl md:text-4xl font-bold mb-4 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                  欢迎来到学习乐园！
                </h3>
                <p class="text-lg md:text-xl text-gray-600 font-medium">
                  快从{menuOpen ? '上方' : '左侧'}选择你想学习的科目吧~ 💪
                </p>
              </div>
            </div>
          {:else if loadingCourses}
            <div class="flex items-center justify-center min-h-[50vh]">
              <div class="text-center">
                <div class="text-6xl mb-4 animate-spin">⭐</div>
                <p class="text-xl font-bold text-gray-700">正在加载课程...</p>
              </div>
            </div>
          {:else if courses.length === 0}
            <div class="flex items-center justify-center min-h-[50vh] text-center">
              <div>
                <div class="text-8xl mb-6">😊</div>
                <h3 class="text-2xl md:text-3xl font-bold mb-4 text-gray-800">还没有课程哦~</h3>
                <p class="text-lg text-gray-600">
                  {getGradeName(selectedGrade)}{getSubjectName(selectedSubject)}的课程正在准备中
                </p>
              </div>
            </div>
          {:else}
            <div>
              <div class="mb-6 pb-4 border-b-4 border-dashed border-purple-200">
                <h2 class="text-3xl md:text-4xl font-bold mb-3 flex items-center gap-3">
                  <span class="text-4xl">{getSubjectStyle(selectedSubject).icon}</span>
                  <span class="bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                    {getGradeName(selectedGrade)}{getSubjectName(selectedSubject)}
                  </span>
                </h2>
                <p class="text-lg text-gray-600 font-medium flex items-center gap-2">
                  <span class="text-2xl">📚</span>
                  共有 <span class="text-2xl font-bold text-purple-600">{courses.length}</span> 门精彩课程等你来学！
                </p>
              </div>

              <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 gap-6">
                {#each courses as course, index}
                  {@const colors = ['border-blue-400 hover:border-blue-500 hover:shadow-blue-200', 
                                     'border-pink-400 hover:border-pink-500 hover:shadow-pink-200',
                                     'border-green-400 hover:border-green-500 hover:shadow-green-200',
                                     'border-yellow-400 hover:border-yellow-500 hover:shadow-yellow-200',
                                     'border-purple-400 hover:border-purple-500 hover:shadow-purple-200']}
                  {@const colorClass = colors[index % colors.length]}
                  <button
                    class="bg-white rounded-2xl p-6 border-4 {colorClass} shadow-lg hover:shadow-2xl transition-all transform hover:-translate-y-2 text-left w-full"
                    onclick={() => viewCourse(course.id)}
                  >
                    <div class="flex items-start justify-between mb-3">
                      <h3 class="text-xl md:text-2xl font-bold text-gray-800 flex-1 leading-tight">{course.title}</h3>
                      <span class="text-3xl ml-2">📘</span>
                    </div>
                    <p class="text-gray-600 mb-4 text-sm md:text-base line-clamp-2 leading-relaxed">
                      {course.description || "快来探索这门课程的精彩内容吧！"}
                    </p>
                    <div class="flex justify-between items-center pt-3 border-t-2 border-dashed border-gray-200">
                      <div class="flex items-center gap-2">
                        <span class="text-2xl">✨</span>
                        <span class="font-bold text-lg text-purple-600">{course.lessonCount}</span>
                        <span class="text-gray-600 font-medium">个课节</span>
                      </div>
                      <span class="text-blue-500 font-bold text-sm md:text-base flex items-center gap-1">
                        开始学习 <span class="text-xl">→</span>
                      </span>
                    </div>
                  </button>
                {/each}
              </div>
            </div>
          {/if}
        </div>
      </div>
    </div>
  {/if}
</div>

<style>
  .line-clamp-2 {
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }

  @keyframes bounce {
    0%, 100% {
      transform: translateY(0);
    }
    50% {
      transform: translateY(-10px);
    }
  }

  .animate-bounce {
    animation: bounce 1s infinite;
  }

  .hover\:scale-102:hover {
    transform: scale(1.02);
  }
</style>
