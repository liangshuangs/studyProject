<script lang="ts">
	import { onMount } from 'svelte';
	import { page } from '$app/stores';
	import { goto } from '$app/navigation';
	import { api } from '$lib/api/client';

	interface Lesson {
		id: number;
		order: number;
		title: string;
		content: string;
		course: {
			id: number;
			title: string;
			subject: { key: string; name: string };
			gradeLevel: { key: string; name: string };
		};
	}

	interface Word {
		word: string;
		phonetic: string;
		known: boolean | null;
	}

	let lesson = $state<Lesson | null>(null);
	let loading = $state(true);
	let words = $state<Word[]>([]);
	let currentIndex = $state(0);
	let isFlipped = $state(false);
	let isEnglish = $state(true);

	let lessonId = $derived(parseInt($page.params.id));
	let currentWord = $derived(words[currentIndex]);
	let progress = $derived(words.length > 0 ? ((currentIndex + 1) / words.length) * 100 : 0);
	let knownCount = $derived(words.filter(w => w.known === true).length);
	let unknownCount = $derived(words.filter(w => w.known === false).length);

	onMount(async () => {
		try {
			lesson = await api.lessons.getById(lessonId);
			if (lesson && lesson.course.subject.key === 'english') {
				parseWords(lesson.content);
				isEnglish = true;
			} else {
				isEnglish = false;
			}
		} catch (error) {
			console.error('加载课节失败:', error);
		} finally {
			loading = false;
		}
	});

	function parseWords(content: string) {
		// 解析格式: word /phonetic/, word /phonetic/
		const regex = /(\w+)\s*\/([^/]+)\//g;
		const matches = [...content.matchAll(regex)];
		words = matches.map(match => ({
			word: match[1],
			phonetic: match[2],
			known: null
		}));
	}

	function flipCard() {
		isFlipped = !isFlipped;
	}

	function markKnown() {
		if (currentWord) {
			currentWord.known = true;
		}
		nextWord();
	}

	function markUnknown() {
		if (currentWord) {
			currentWord.known = false;
		}
		nextWord();
	}

	function nextWord() {
		isFlipped = false;
		if (currentIndex < words.length - 1) {
			currentIndex++;
		}
	}

	function prevWord() {
		isFlipped = false;
		if (currentIndex > 0) {
			currentIndex--;
		}
	}

	function resetProgress() {
		words = words.map(w => ({ ...w, known: null }));
		currentIndex = 0;
		isFlipped = false;
	}

	function goBack() {
		if (lesson) {
			goto(`/course/${lesson.course.id}`);
		} else {
			goto('/');
		}
	}
</script>

<div class="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-pink-50">
	<div class="max-w-5xl mx-auto px-6 py-6">
		<!-- 顶部导航 -->
		<div class="mb-6 flex items-center justify-between">
			<button 
				class="px-5 py-2.5 bg-white/80 backdrop-blur-sm rounded-xl shadow-sm hover:shadow-md transition-all text-gray-700 hover:text-gray-900 flex items-center gap-2 text-base font-medium border border-gray-200/50"
				onclick={goBack}
			>
				<span class="text-lg">←</span>
				<span>返回课程</span>
			</button>

			<button
				class="px-5 py-2.5 bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 text-white rounded-xl shadow-lg hover:shadow-xl transition-all font-medium flex items-center gap-2"
				onclick={() => goto(`/lesson/${lessonId}/exercises`)}
			>
				<span class="text-lg">📝</span>
				<span>开始练习</span>
			</button>
		</div>

		{#if loading}
			<div class="flex items-center justify-center min-h-[60vh]">
				<div class="text-center">
					<div class="text-6xl mb-4 animate-bounce">📚</div>
					<p class="text-xl font-bold text-gray-700">正在加载课节...</p>
				</div>
			</div>
		{:else if lesson}
			{#if isEnglish && words.length > 0}
				<!-- 单词记忆卡片模式 -->
				<div class="max-w-3xl mx-auto">
					<!-- 重新开始按钮 -->
					<div class="flex justify-end mb-4">
						<button
							class="px-4 py-2 bg-white/80 backdrop-blur-sm rounded-xl shadow-sm hover:shadow-md transition-all text-purple-600 hover:text-purple-700 font-medium border border-purple-200 text-sm"
							onclick={resetProgress}
						>
							🔄 重新开始
						</button>
					</div>
					<!-- 进度条 -->
					<div class="mb-8">
						<div class="flex justify-between items-center mb-3">
							<span class="text-sm font-semibold text-gray-600">
								第 {currentIndex + 1} / {words.length} 个单词
							</span>
							<div class="flex gap-4 text-sm font-medium">
								<span class="text-green-600">✓ {knownCount}</span>
								<span class="text-orange-600">✗ {unknownCount}</span>
							</div>
						</div>
						<div class="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
							<div 
								class="h-full bg-gradient-to-r from-purple-500 to-pink-500 transition-all duration-300 rounded-full"
								style="width: {progress}%"
							></div>
						</div>
					</div>

					<!-- 卡片 -->
					<div class="perspective-1000 mb-8">
						<button
							class="card-container w-full h-96 relative"
							onclick={flipCard}
							class:flipped={isFlipped}
						>
							<!-- 正面 - 英文单词 -->
							<div class="card-face card-front absolute inset-0 bg-gradient-to-br from-white to-blue-50 rounded-3xl shadow-2xl border-2 border-blue-200 flex flex-col items-center justify-center p-12">
								<div class="text-sm font-medium text-gray-500 mb-4">点击翻转查看音标</div>
								<div class="text-7xl font-bold text-gray-800 mb-6">
									{currentWord?.word}
								</div>
								<div class="w-20 h-1 bg-gradient-to-r from-purple-400 to-pink-400 rounded-full"></div>
							</div>

							<!-- 背面 - 音标 -->
							<div class="card-face card-back absolute inset-0 bg-gradient-to-br from-purple-50 to-pink-50 rounded-3xl shadow-2xl border-2 border-purple-200 flex flex-col items-center justify-center p-12">
								<div class="text-5xl font-bold text-gray-800 mb-8">
									{currentWord?.word}
								</div>
								<div class="text-4xl text-purple-600 font-medium mb-4">
									/{currentWord?.phonetic}/
								</div>
								<div class="text-sm font-medium text-gray-500 mt-6">点击翻转返回</div>
							</div>
						</button>
					</div>

					<!-- 操作按钮 -->
					<div class="grid grid-cols-2 gap-4 mb-6">
						<button
							class="py-6 bg-gradient-to-r from-orange-400 to-red-400 hover:from-orange-500 hover:to-red-500 text-white rounded-2xl font-bold text-xl shadow-lg hover:shadow-xl transition-all transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
							onclick={markUnknown}
							disabled={!isFlipped}
						>
							<div class="flex items-center justify-center gap-3">
								<span class="text-3xl">😕</span>
								<span>不认识</span>
							</div>
						</button>
						<button
							class="py-6 bg-gradient-to-r from-green-400 to-emerald-400 hover:from-green-500 hover:to-emerald-500 text-white rounded-2xl font-bold text-xl shadow-lg hover:shadow-xl transition-all transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
							onclick={markKnown}
							disabled={!isFlipped}
						>
							<div class="flex items-center justify-center gap-3">
								<span class="text-3xl">😊</span>
								<span>认识</span>
							</div>
						</button>
					</div>

					<!-- 导航按钮 -->
					<div class="flex justify-center gap-4">
						<button
							class="px-6 py-3 bg-white/80 backdrop-blur-sm rounded-xl shadow-sm hover:shadow-md transition-all text-gray-700 font-medium border border-gray-200 disabled:opacity-40 disabled:cursor-not-allowed"
							onclick={prevWord}
							disabled={currentIndex === 0}
						>
							← 上一个
						</button>
						<button
							class="px-6 py-3 bg-white/80 backdrop-blur-sm rounded-xl shadow-sm hover:shadow-md transition-all text-gray-700 font-medium border border-gray-200 disabled:opacity-40 disabled:cursor-not-allowed"
							onclick={nextWord}
							disabled={currentIndex === words.length - 1}
						>
							下一个 →
						</button>
					</div>

					<!-- 完成提示 -->
					{#if currentIndex === words.length - 1 && currentWord?.known !== null}
						<div class="mt-8 bg-gradient-to-r from-green-50 to-emerald-50 rounded-2xl p-6 border-2 border-green-200 text-center">
							<div class="text-4xl mb-3">🎉</div>
							<p class="text-xl font-bold text-gray-800 mb-2">学习完成！</p>
							<p class="text-gray-600">
								认识 <span class="font-bold text-green-600">{knownCount}</span> 个，
								不认识 <span class="font-bold text-orange-600">{unknownCount}</span> 个
							</p>
						</div>
					{/if}
				</div>
			{:else}
				<!-- 普通课节内容显示 -->
				<div class="bg-white/90 backdrop-blur-sm rounded-2xl shadow-lg p-8 border border-purple-100">
					<!-- 标签 -->
					<div class="flex flex-wrap gap-2 mb-4">
						<span class="px-4 py-1.5 bg-yellow-100 text-yellow-700 rounded-full text-sm font-medium">
							🎓 {lesson.course.gradeLevel.name}
						</span>
						<span class="px-4 py-1.5 bg-blue-100 text-blue-700 rounded-full text-sm font-medium">
							📚 {lesson.course.subject.name}
						</span>
						<span class="px-4 py-1.5 bg-purple-100 text-purple-700 rounded-full text-sm font-medium">
							第 {lesson.order} 课
						</span>
					</div>

					<!-- 课程标题 -->
					<p class="text-sm text-gray-500 mb-2">{lesson.course.title}</p>
					
					<!-- 课节标题 -->
					<h1 class="text-3xl font-bold text-gray-800 mb-6">{lesson.title}</h1>

					<!-- 课节内容 -->
					<div class="prose prose-lg max-w-none text-gray-700 leading-relaxed">
						{@html lesson.content.replace(/\n/g, '<br>')}
					</div>
				</div>
			{/if}
		{:else}
			<div class="flex items-center justify-center min-h-[60vh]">
				<div class="bg-white/90 backdrop-blur-sm rounded-3xl shadow-xl p-12 text-center border border-white/50">
					<div class="text-6xl mb-4">😢</div>
					<p class="text-2xl font-bold text-gray-800 mb-2">课节不存在</p>
					<p class="text-base text-gray-600 mb-6">可能已被删除或链接有误</p>
					<button
						class="px-8 py-3 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-xl font-bold shadow-lg hover:shadow-xl transition-all hover:scale-105"
						onclick={goBack}
					>
						返回
					</button>
				</div>
			</div>
		{/if}
	</div>
</div>

<style>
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

	/* 3D翻转卡片效果 */
	.perspective-1000 {
		perspective: 1000px;
	}

	.card-container {
		transform-style: preserve-3d;
		transition: transform 0.6s;
	}

	.card-container.flipped {
		transform: rotateY(180deg);
	}

	.card-face {
		backface-visibility: hidden;
		-webkit-backface-visibility: hidden;
	}

	.card-back {
		transform: rotateY(180deg);
	}
</style>
